import React from 'react';
import { View, ViewStyle } from 'react-native';
import { styles } from './styles';

interface FooterComponentProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

const FooterComponent: React.FC<FooterComponentProps> = ({ children, style }) => {
  return (
    <View style={[styles.footer, style]}>
      {children}
    </View>
  );
};



export default FooterComponent;
