import { useEffect, useState } from 'react'
import { Appearance, View } from 'nitro-ui-renderer'
import { createStackNavigator, NavigationContainer, zoomBackTransition } from 'nitro-ui-navigation'
import { SplashScreen } from './components/SplashScreen'
import { NotesProvider } from './hooks/useNotes'
import { MainScreen } from './screens/MainScreen'
import { EditorScreen } from './screens/EditorScreen'
import { SearchScreen } from './screens/SearchScreen'
import { loadThemePreference } from './storage/settingsStorage'
import type { Routes } from './types/navigation'

const Stack = createStackNavigator<Routes>()

export function App() {
  const [splashDone, setSplashDone] = useState(false)

  useEffect(() => {
    const preference = loadThemePreference()
    Appearance.setColorScheme(preference === 'system' ? 'auto' : preference)
  }, [])

  return (
    <NotesProvider>
      <View layout={{ flex: 1 }}>
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Main"
            screenOptions={{ headerShown: false, androidBackTransition: zoomBackTransition }}
          >
            <Stack.Screen name="Main" component={MainScreen} />
            <Stack.Screen
              name="Editor"
              component={EditorScreen}
              options={{
                headerShown: false,
                presentation: 'modal',
                sheetAllowedDetents: [1],
                sheetInitialDetentIndex: 'last',
                sheetCornerRadius: 26,
                sheetGrabberVisible: false,
              }}
            />
            <Stack.Screen name="Search" component={SearchScreen} />
          </Stack.Navigator>
        </NavigationContainer>
        {splashDone ? null : <SplashScreen onFinish={() => setSplashDone(true)} />}
      </View>
    </NotesProvider>
  )
}
