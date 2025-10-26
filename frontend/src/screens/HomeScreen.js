import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { parseRecipe } from '../services/api';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';

export default function HomeScreen({ navigation }) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const handleParseRecipe = async () => {
    if (!url.trim()) {
      Alert.alert('Error', 'Please enter a recipe URL');
      return;
    }

    setLoading(true);
    try {
      const result = await parseRecipe(url.trim());
      
      if (result.success && result.recipe) {
        // Navigate to recipe detail screen
        navigation.navigate('RecipeDetail', { recipe: result.recipe });
      } else {
        Alert.alert('Error', 'Failed to parse recipe');
      }
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleExampleRecipe = () => {
    // For quick testing - use a popular recipe blog
    setUrl('https://www.allrecipes.com/recipe/23600/worlds-best-lasagna/');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.title}>🍳 AI Cooking Assistant</Text>
          <Text style={styles.subtitle}>
            Paste a recipe URL and let AI guide you through cooking!
          </Text>
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Paste recipe URL here..."
            value={url}
            onChangeText={setUrl}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            editable={!loading}
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleParseRecipe}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Parse Recipe</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.exampleButton}
            onPress={handleExampleRecipe}
            disabled={loading}
          >
            <Text style={styles.exampleButtonText}>Try Example Recipe</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.supportedSites}>
          <Text style={styles.supportedTitle}>Supported Sites:</Text>
          <Text style={styles.supportedText}>
            • Recipe blogs (AllRecipes, Food Network, etc.){'\n'}
            • YouTube videos (with transcripts){'\n'}
            • TikTok recipe videos{'\n'}
            • Instagram reels
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: SPACING.lg,
  },
  header: {
    alignItems: 'center',
    marginTop: SPACING.xl,
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textLight,
    textAlign: 'center',
    paddingHorizontal: SPACING.md,
  },
  inputContainer: {
    marginBottom: SPACING.xl,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    backgroundColor: '#F8F9FA',
    marginBottom: SPACING.md,
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  exampleButton: {
    backgroundColor: COLORS.secondary,
    padding: SPACING.sm,
    borderRadius: 8,
    alignItems: 'center',
  },
  exampleButtonText: {
    color: '#FFFFFF',
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
  },
  supportedSites: {
    backgroundColor: '#F0F7FF',
    padding: SPACING.md,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.secondary,
  },
  supportedTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  supportedText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
    lineHeight: 20,
  },
});
