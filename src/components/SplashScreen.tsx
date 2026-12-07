import { useEffect, useRef } from 'react'
import { AnimationCurve, Image, Text, View, type ViewRef } from 'nitro-ui-renderer'
import logo from '../assets/logo.svg'
import { useTheme } from '../theme/colors'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'

interface SplashScreenProps {
  onFinish: () => void
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const colors = useTheme()
  const overlayRef = useRef<ViewRef>(null)
  const logoRef = useRef<ViewRef>(null)

  useEffect(() => {
    const logo = logoRef.current
    const overlay = overlayRef.current

    if (logo !== null) {
      logo
        .animateSpring(0.7, 0.75, () => {
          logo.setScale(1, 1, 1)
          logo.opacity = 1
        })
        .startAnimation()
    }

    const fadeTimer = setTimeout(() => {
      if (overlay !== null) {
        overlay
          .animate(0.4, AnimationCurve.EaseOut, () => {
            overlay.opacity = 0
          })
          .startAnimation()
      }
    }, 850)

    const finishTimer = setTimeout(onFinish, 1250)

    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(finishTimer)
    }
  }, [onFinish])

  return (
    <View
      ref={overlayRef}
      layout={{
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        justifyContent: 'center',
        alignItems: 'center',
      }}
      style={{ background: colors.background }}
    >
      <View ref={logoRef} layout={{ width: 92, height: 92 }} style={{ opacity: 0, scale: 0.7 }}>
        <Image
          image={logo}
          resizeMode="contain"
          layout={{ width: 92, height: 92 }}
          style={{
            filter: [
              { dropShadow: { offsetX: 0, offsetY: 10, color: colors.shadow, standardDeviation: 18 } },
            ],
          }}
        />
      </View>

      <Text
        fontSize={typography.fontSize.hero}
        fontWeight="bold"
        color={colors.textPrimary}
        layout={{ marginTop: spacing.xl }}
      >
        QuickNotes
      </Text>
      <Text
        fontSize={typography.fontSize.body}
        color={colors.textSecondary}
        layout={{ marginTop: spacing.xs }}
      >
        Capture your thoughts
      </Text>

      <View layout={{ position: 'absolute', bottom: spacing.xxl, left: 0, right: 0, alignItems: 'center' }}>
        <Text fontSize={typography.fontSize.small} color={colors.textTertiary}>
          Developed by parvezhossainme
        </Text>
      </View>
    </View>
  )
}
