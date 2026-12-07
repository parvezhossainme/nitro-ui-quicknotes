import { createStackNavigator, NavigationContainer, zoomBackTransition } from 'nitro-ui-navigation'
import { NotesProvider } from './hooks/useNotes'
import { HomeScreen } from './screens/HomeScreen'
import { EditorScreen } from './screens/EditorScreen'
import type { Routes } from './types/navigation'

const Stack = createStackNavigator<Routes>()

export function App() {
  return (
    <NotesProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{ headerShown: false, androidBackTransition: zoomBackTransition }}
        >
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Editor" component={EditorScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </NotesProvider>
  )
}
