import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

type Variant = 'finance' | 'savings' | 'insight' | 'empty';

export function PremiumIllustration({
  variant = 'finance',
  size = 240,
}: {
  variant?: Variant;
  size?: number;
}) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 240 240">
        <Defs>
          <LinearGradient id="navyCard" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#263B72" />
            <Stop offset="1" stopColor="#111D42" />
          </LinearGradient>
          <LinearGradient id="mint" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#65D9B3" />
            <Stop offset="1" stopColor="#19A77D" />
          </LinearGradient>
          <LinearGradient id="lavender" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#F1F1FF" />
            <Stop offset="1" stopColor="#E4EAF8" />
          </LinearGradient>
          <LinearGradient id="insightOrb" x1="72" y1="75" x2="168" y2="169">
            <Stop offset="0" stopColor="#8B83FF" />
            <Stop offset="1" stopColor="#35C6A0" />
          </LinearGradient>
        </Defs>
        <Circle cx="120" cy="120" r="108" fill="url(#lavender)" />
        <Ellipse cx="121" cy="188" rx="70" ry="12" fill="#263B72" opacity="0.08" />
        <Circle cx="181" cy="62" r="13" fill="#F3C969" opacity="0.9" />
        <Circle cx="54" cy="90" r="7" fill="#FFFFFF" opacity="0.9" />
        {variant === 'insight' ? (
          <>
            <Circle cx="120" cy="120" r="67" fill="#7770EA" opacity="0.08" />
            <Ellipse cx="120" cy="120" rx="82" ry="38" fill="none" stroke="#837DEE" strokeWidth="2" opacity="0.48" transform="rotate(-32 120 120)" />
            <Ellipse cx="120" cy="120" rx="82" ry="38" fill="none" stroke="#36B994" strokeWidth="2" opacity="0.38" transform="rotate(42 120 120)" />
            <Circle cx="120" cy="120" r="44" fill="url(#insightOrb)" />
            <Circle cx="120" cy="120" r="31" fill="#FFFFFF" opacity="0.12" />
            <Path d="M120 91l6.5 19.5L146 117l-19.5 6.5L120 143l-6.5-19.5L94 117l19.5-6.5L120 91z" fill="#FFFFFF" />
            <Circle cx="43" cy="125" r="7" fill="#7B74E8" />
            <Circle cx="189" cy="82" r="8" fill="#36B994" />
            <Path d="M185 153l3.5 8.5L197 165l-8.5 3.5L185 177l-3.5-8.5L173 165l8.5-3.5L185 153z" fill="#F2C96D" />
            <Circle cx="68" cy="73" r="4" fill="#FFFFFF" />
          </>
        ) : variant === 'finance' ? (
          <>
            <Rect x="54" y="78" width="132" height="91" rx="20" fill="#AEBBE0" opacity="0.35" transform="rotate(-7 120 124)" />
            <Rect x="55" y="68" width="132" height="91" rx="20" fill="url(#navyCard)" />
            <Rect x="71" y="84" width="33" height="23" rx="7" fill="#F2C96D" />
            <Path d="M87 84v23M71 95h33" stroke="#D8A842" strokeWidth="1.5" opacity="0.7" />
            <Rect x="72" y="124" width="59" height="6" rx="3" fill="#FFFFFF" opacity="0.88" />
            <Rect x="72" y="137" width="36" height="5" rx="2.5" fill="#C5CBE0" opacity="0.7" />
            <Circle cx="162" cy="136" r="12" fill="url(#mint)" />
            <Path d="M158 136l3 3 6-7" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <Path d="M47 186c22-15 33-10 48-27 15-17 26-18 39-12 13 6 24 1 43-27" fill="none" stroke="url(#mint)" strokeWidth="7" strokeLinecap="round" />
            <Circle cx="177" cy="119" r="6" fill="#19A77D" />
          </>
        ) : variant === 'savings' ? (
          <>
            <Path d="M73 109c0-25 21-45 47-45s47 20 47 45v53H73v-53z" fill="url(#navyCard)" />
            <Path d="M83 125h74v37H83z" fill="#283D73" />
            <Path d="M104 72V57h32v15" fill="none" stroke="#19A77D" strokeWidth="8" strokeLinecap="round" />
            <Circle cx="120" cy="111" r="31" fill="#FFFFFF" />
            <Path d="M120 88c-10 12-12 30 0 46M120 88c10 12 12 30 0 46" fill="none" stroke="url(#mint)" strokeWidth="7" strokeLinecap="round" />
            <Circle cx="61" cy="145" r="17" fill="#F3C969" />
            <Path d="M61 136v18M67 140c-2-4-10-4-11 0-1 5 10 4 10 9-1 5-9 5-12 1" fill="none" stroke="#8E6418" strokeWidth="2" strokeLinecap="round" />
            <Circle cx="184" cy="116" r="13" fill="#F3C969" />
            <Path d="M184 109v14M188 112c-1-3-7-3-8 0-1 4 7 3 7 7-1 4-6 4-9 1" fill="none" stroke="#8E6418" strokeWidth="1.7" strokeLinecap="round" />
          </>
        ) : (
          <>
            <Rect x="66" y="61" width="108" height="125" rx="19" fill="#FFFFFF" />
            <Rect x="79" y="78" width="54" height="7" rx="3.5" fill="#D9DEEB" />
            <Rect x="79" y="94" width="76" height="5" rx="2.5" fill="#E8EBF2" />
            <Rect x="79" y="105" width="67" height="5" rx="2.5" fill="#E8EBF2" />
            <Rect x="79" y="125" width="13" height="26" rx="5" fill="#DCE2F0" />
            <Rect x="99" y="116" width="13" height="35" rx="5" fill="#BFCBE6" />
            <Rect x="119" y="106" width="13" height="45" rx="5" fill="#72D6B2" />
            <Rect x="139" y="96" width="13" height="55" rx="5" fill="url(#mint)" />
            <Circle cx="164" cy="165" r="20" fill="url(#mint)" />
            <Path d="M154 165h20M164 155v20" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
      </Svg>
    </View>
  );
}
