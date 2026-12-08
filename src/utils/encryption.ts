import CryptoJS from 'crypto-js'
import type { NoteLock } from '../types/note'

const KEY_BYTES = 32
const VERIFIER_BYTES = 32
const SALT_BYTES = 16
const IV_BYTES = 16
const PBKDF2_ITERATIONS = 10000

function randomBase64(byteLength: number): string {
  const words: number[] = []
  const wordCount = Math.ceil(byteLength / 4)
  for (let index = 0; index < wordCount; index += 1) {
    const high = Math.floor(Math.random() * 0x10000)
    const low = Math.floor(Math.random() * 0x10000)
    words.push((high << 16) | low)
  }
  return CryptoJS.lib.WordArray.create(words, byteLength).toString(CryptoJS.enc.Base64)
}

function derive(password: string, salt: string): { key: CryptoJS.lib.WordArray; verifier: CryptoJS.lib.WordArray } {
  const saltWords = CryptoJS.enc.Base64.parse(salt)
  const derived = CryptoJS.PBKDF2(password, saltWords, {
    keySize: (KEY_BYTES + VERIFIER_BYTES) / 4,
    iterations: PBKDF2_ITERATIONS,
    hasher: CryptoJS.algo.SHA256,
  })
  const key = CryptoJS.lib.WordArray.create(derived.words.slice(0, KEY_BYTES / 4))
  const verifier = CryptoJS.lib.WordArray.create(derived.words.slice(KEY_BYTES / 4))
  return { key, verifier }
}

function base64Equal(left: string, right: string): boolean {
  if (left.length !== right.length) return false
  let difference = 0
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index)
  }
  return difference === 0
}

export function encryptContent(plaintext: string, password: string): NoteLock {
  const salt = randomBase64(SALT_BYTES)
  const iv = randomBase64(IV_BYTES)
  const { key, verifier } = derive(password, salt)
  const encrypted = CryptoJS.AES.encrypt(plaintext, key, {
    iv: CryptoJS.enc.Base64.parse(iv),
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  })
  return {
    salt,
    iv,
    ciphertext: encrypted.ciphertext.toString(CryptoJS.enc.Base64),
    verifier: verifier.toString(CryptoJS.enc.Base64),
  }
}

export function verifyPassword(lock: NoteLock, password: string): boolean {
  const { verifier } = derive(password, lock.salt)
  return base64Equal(verifier.toString(CryptoJS.enc.Base64), lock.verifier)
}

export function decryptContent(lock: NoteLock, password: string): string {
  const { key } = derive(password, lock.salt)
  const ciphertext = CryptoJS.enc.Base64.parse(lock.ciphertext)
  const decrypted = CryptoJS.AES.decrypt(
    CryptoJS.lib.CipherParams.create({ ciphertext }),
    key,
    {
      iv: CryptoJS.enc.Base64.parse(lock.iv),
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    },
  )
  return decrypted.toString(CryptoJS.enc.Utf8)
}
