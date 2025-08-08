import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Sparkles, Zap, Crown, Star } from 'lucide-react-native';

const processingSteps = [
  { icon: Sparkles, text: 'Analyzing your photo...', color: '#6366f1' },
  { icon: Zap, text: 'Applying AI magic...', color: '#f472b6' },
  { icon: Crown, text: 'Professional enhancement...', color: '#10b981' },
  { icon: Star, text: 'Finalizing masterpiece...', color: '#f59e0b' },
];

export function ProcessingScreen() {
  const [currentStep, setCurrentStep] = useState(0);
  const [pulseAnim] = useState(new Animated.Value(1));
  const [rotateAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    // Pulse animation
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );

    // Rotation animation
    const rotateAnimation = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      })
    );

    pulseAnimation.start();
    rotateAnimation.start();

    // Step progression
    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % processingSteps.length);
    }, 2000);

    return () => {
      pulseAnimation.stop();
      rotateAnimation.stop();
      clearInterval(stepInterval);
    };
  }, []);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const CurrentStepIcon = processingSteps[currentStep].icon;

  return (
    <LinearGradient colors={['#0f0f23', '#1a1a2e']} style={styles.container}>
      <View style={styles.content}>
        {/* Main Animation */}
        <View style={styles.animationContainer}>
          <Animated.View
            style={[
              styles.outerCircle,
              {
                transform: [{ scale: pulseAnim }, { rotate: spin }],
              },
            ]}>
            <LinearGradient
              colors={['#6366f1', '#f472b6', '#10b981', '#f59e0b']}
              style={styles.gradientCircle}>
              <View style={styles.innerCircle}>
                <CurrentStepIcon 
                  size={40} 
                  color={processingSteps[currentStep].color} 
                  strokeWidth={2} 
                />
              </View>
            </LinearGradient>
          </Animated.View>
        </View>

        {/* Processing Text */}
        <View style={styles.textContainer}>
          <Text style={styles.mainText}>AI is working its magic</Text>
          <Text style={styles.stepText}>{processingSteps[currentStep].text}</Text>
          <Text style={styles.timeText}>This usually takes 30-60 seconds</Text>
        </View>

        {/* Progress Steps */}
        <View style={styles.stepsContainer}>
          {processingSteps.map((step, index) => (
            <View key={index} style={styles.stepItem}>
              <View
                style={[
                  styles.stepDot,
                  {
                    backgroundColor: index <= currentStep ? step.color : 'rgba(255, 255, 255, 0.2)',
                  },
                ]}>
                {index <= currentStep && (
                  <step.icon size={12} color="white" strokeWidth={2} />
                )}
              </View>
              <Text
                style={[
                  styles.stepLabel,
                  { color: index <= currentStep ? 'white' : '#64748b' },
                ]}>
                {step.text.split(' ')[0]}
              </Text>
            </View>
          ))}
        </View>

        {/* Fun Facts */}
        <View style={styles.factsContainer}>
          <Text style={styles.factsTitle}>Did you know?</Text>
          <Text style={styles.factsText}>
            Our AI analyzes over 1000 facial features to create the perfect enhancement
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  animationContainer: {
    marginBottom: 48,
  },
  outerCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradientCircle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 3,
  },
  innerCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  mainText: {
    fontSize: 24,
    fontWeight: '800',
    color: 'white',
    marginBottom: 8,
    textAlign: 'center',
  },
  stepText: {
    fontSize: 16,
    color: '#94a3b8',
    marginBottom: 8,
    textAlign: 'center',
  },
  timeText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
  },
  stepsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 48,
    paddingHorizontal: 20,
  },
  stepItem: {
    alignItems: 'center',
    flex: 1,
  },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  factsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  factsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
    marginBottom: 8,
    textAlign: 'center',
  },
  factsText: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 20,
  },
});