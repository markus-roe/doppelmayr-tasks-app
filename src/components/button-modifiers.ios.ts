import { buttonBorderShape, buttonStyle } from '@expo/ui/swift-ui/modifiers';

export function brandButtonModifiers() {
  return [buttonStyle('plain'), buttonBorderShape('roundedRectangle', 4)];
}
