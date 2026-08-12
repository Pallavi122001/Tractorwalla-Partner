import React from 'react';
import { View, Text } from '@components';
import { useTheme } from '@theme';
import { createStyles } from './styles';
import { CheckIcon } from '@assets/icons';

interface StepIndicatorProps {
  currentStep: number;
  totalSteps?: number;
}

const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep, totalSteps = 3 }) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  const steps = Array.from({ length: totalSteps }, (_, i) => i + 1);

  return (
    <View style={styles.container}>
      <View style={styles.stepperRow}>
        <View style={styles.connectingLine} />
        {steps.map(stepNum => {
          const isCompleted = stepNum < currentStep;
          const isActive = stepNum === currentStep;

          let circleStyle = styles.stepCircle;
          if (isCompleted) {
            circleStyle = { ...circleStyle, ...styles.completedCircle };
          } else if (isActive) {
            circleStyle = { ...circleStyle, ...styles.activeCircle };
          } else {
            circleStyle = { ...circleStyle, ...styles.inactiveCircle };
          }

          return (
            <View key={stepNum} style={circleStyle}>
              {isCompleted ? (
                <CheckIcon size={12} color={theme.colors.white} />
              ) : (
                <Text
                  variant="medium"
                  color={isActive ? theme.colors.white : (theme.colors.brandGreen || '#105D38')}
                  size={12}
                >
                  {stepNum}
                </Text>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default StepIndicator;
