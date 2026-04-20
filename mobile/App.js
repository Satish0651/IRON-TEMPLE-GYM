import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import MemberListScreen from './src/screens/MemberListScreen';
import AddMemberScreen from './src/screens/AddMemberScreen';
import PaymentScreen from './src/screens/PaymentScreen';

const Stack = createStackNavigator();
const Tab   = createBottomTabNavigator();

const DARK_THEME = {
  dark: true,
  colors: {
    background:    '#090909',
    card:          '#111111',
    text:          '#ffffff',
    border:        '#1f1f1f',
    notification:  '#f5c518',
    primary:       '#f5c518',
  },
};

function MembersStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MemberList"  component={MemberListScreen} />
      <Stack.Screen name="AddMember"   component={AddMemberScreen} />
      <Stack.Screen name="Payment"     component={PaymentScreen} />
    </Stack.Navigator>
  );
}

function AuthenticatedApp() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#111',
          borderTopColor: '#1f1f1f',
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor:   '#f5c518',
        tabBarInactiveTintColor: '#555',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarIcon: ({ focused, color }) => {
          const icons = { Members: '👥', Profile: '⚙️' };
          return <Text style={{ fontSize: focused ? 22 : 18 }}>{icons[route.name]}</Text>;
        },
      })}
    >
      <Tab.Screen name="Members" component={MembersStack} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { admin, loading } = useAuth();
  if (loading) return null;
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {admin ? (
        <Stack.Screen name="Main" component={AuthenticatedApp} />
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer theme={DARK_THEME}>
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}
