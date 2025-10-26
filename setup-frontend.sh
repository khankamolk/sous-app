#!/bin/bash

# Initialize Expo React Native app
echo "🚀 Initializing React Native app with Expo..."

cd /home/claude/cooking-assistant-app

# Create expo app
npx create-expo-app@latest frontend --template blank

cd frontend

# Install dependencies
echo "📦 Installing dependencies..."
npm install @react-navigation/native @react-navigation/native-stack
npm install react-native-screens react-native-safe-area-context
npm install axios
npm install @expo/vector-icons
npm install expo-av  # For audio/timer features

# Optional: Vapi SDK (you'll need to add this manually based on their docs)
# npm install @vapi-ai/react-native

echo "✅ Frontend setup complete!"
echo "Run 'cd frontend && npx expo start' to start the dev server"
