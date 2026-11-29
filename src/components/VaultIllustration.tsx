
import Svg, {
  Circle,
  Path,
  Rect,
  G,
} from "react-native-svg";

import { COLORS } from "../constants/colors";

type VaultIllustrationProps = {
  size?: number;
};

export default function VaultIllustration({
  size = 240,
}: VaultIllustrationProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 280 280"
    >
      {/* Decorative circles */}

      <G fill="none" stroke={COLORS.gold}>
        <Circle
          cx={140}
          cy={140}
          r={112}
          strokeWidth={0.5}
          opacity={0.4}
        />

        <Circle
          cx={140}
          cy={140}
          r={99}
          strokeWidth={1}
        />

        <Circle
          cx={140}
          cy={140}
          r={85}
          strokeWidth={0.6}
        />

        <Circle
          cx={140}
          cy={140}
          r={70}
          strokeWidth={0.6}
          strokeDasharray="2 5"
        />

        {/* Circular decorations */}

        {Array.from({ length: 8 }, (_, index) => {
          const angle = (index * Math.PI) / 4;

          return (
            <Circle
              key={index}
              cx={140 + 99 * Math.cos(angle)}
              cy={140 + 99 * Math.sin(angle)}
              r={4}
              fill={COLORS.background}
              strokeWidth={1}
            />
          );
        })}

        {/* Outer shield */}

        <Path
          d="M140 74
             Q164 94 191 97
             L187 148
             Q184 181 140 208
             Q96 181 93 148
             L89 97
             Q116 94 140 74Z"
          strokeWidth={1.8}
        />

        {/* Inner shield */}

        <Path
          d="M140 85
             Q161 103 181 106
             L177 148
             Q174 173 140 195
             Q106 173 103 148
             L99 106
             Q119 103 140 85Z"
          strokeWidth={0.6}
        />

        {/* Lock body */}

        <Rect
          x={120}
          y={128}
          width={40}
          height={35}
          rx={5}
          stroke={COLORS.primary}
          strokeWidth={2}
        />

        {/* Lock handle */}

        <Path
          d="M127 128 V116
             A13 13 0 0 1 153 116
             V128"
          stroke={COLORS.primary}
          strokeWidth={2}
        />

        {/* Keyhole */}

        <Circle
          cx={140}
          cy={141}
          r={4}
          fill={COLORS.gold}
        />

        <Path
          d="M140 145 V153"
          strokeWidth={2.5}
          strokeLinecap="round"
        />

        {/* Decorative stars */}

        <Path
          d="M50 55 L54 64 L63 68
             L54 72 L50 81 L46 72
             L37 68 L46 64 Z"
        />

        <Path
          d="M229 205 L233 214 L242 218
             L233 222 L229 231 L225 222
             L216 218 L225 214 Z"
        />

        <Path d="M222 49 V65 M214 57 H230" />

        <Path d="M53 208 V220 M47 214 H59" />
      </G>
    </Svg>
  );
}
