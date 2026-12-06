import React from 'react';
import { Ionicons } from '@expo/vector-icons';

type Props = {
  name: React.ComponentProps<typeof Ionicons>['name'];
  size?: number;
  color: React.ComponentProps<typeof Ionicons>['color'];
};

export function Icon({ name, size = 24, color }: Props) {
  return <Ionicons name={name} size={size} color={color} />;
}

export default Icon;