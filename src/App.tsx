import { useEffect } from 'react'
import { Appearance } from 'nitro-ui-renderer'
import { createStackNavigator, NavigationContainer, zoomBackTransition } from 'nitro-ui-navigation'
import { NotesProvider } from './hooks/useNotes'
import { MainScreen } from './screens/MainScreen'
import { EditorScreen } from './screens/EditorScreen'
import { SearchScreen } from './screens/SearchScreen'
import { loadThemePreference } from './storage/settingsStorage'
import type { Routes } from './types/navigation'

const Stack = createStackNavigator<Routes>()

export function App() {
  useEffect(() => {
    const preference = loadThemePreference()
    Appearance.setColorScheme(preference === 'system' ? 'auto' : preference)
  }, [])

  return (
    <NotesProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Main"
          screenOptions={{ headerShown: false, androidBackTransition: zoomBackTransition }}
        >
          <Stack.Screen name="Main" component={MainScreen} />
          <Stack.Screen name="Editor" component={EditorScreen} />
          <Stack.Screen name="Search" component={SearchScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </NotesProvider>
  )
}
