import { useState } from 'react'
import { View } from 'nitro-ui-renderer'
import { BottomTabBar } from '../components/BottomTabBar'
import { useTheme } from '../theme/colors'
import type { Category } from '../types/note'
import type { MainTab } from '../types/navigation'
import { HomeScreen } from './HomeScreen'
import { CategoriesScreen } from './CategoriesScreen'
import { FavoritesScreen } from './FavoritesScreen'
import { SettingsScreen } from './SettingsScreen'

export function MainScreen() {
  const colors = useTheme()
  const [activeTab, setActiveTab] = useState<MainTab>('Home')
  const [homeCategory, setHomeCategory] = useState<Category | null>(null)

  const handleSelectCategory = (category: Category) => {
    setHomeCategory(category)
    setActiveTab('Home')
  }

  return (
    <View layout={{ flex: 1 }} style={{ background: colors.background }}>
      <View layout={{ flex: 1 }}>
        {activeTab === 'Home' ? (
          <HomeScreen selectedCategory={homeCategory} onSelectCategory={setHomeCategory} />
        ) : activeTab === 'Categories' ? (
          <CategoriesScreen onSelectCategory={handleSelectCategory} />
        ) : activeTab === 'Favorites' ? (
          <FavoritesScreen />
        ) : (
          <SettingsScreen />
        )}
      </View>
      <BottomTabBar activeTab={activeTab} onChange={setActiveTab} />
    </View>
  )
}
