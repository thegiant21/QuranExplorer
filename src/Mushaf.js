import React, { useMemo } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useFonts } from "expo-font";
import { AmiriQuran_400Regular } from "@expo-google-fonts/amiri-quran";
import PagerView from "react-native-pager-view";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { G, Path, Circle, Rect } from "react-native-svg";
import Ionicons from "@expo/vector-icons/Ionicons";
import { progress } from "./hooks";
import { groupPages, opening } from "./pages";

const ar = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
function Tool({ icon, label, onPress, disabled = false, caption }) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.tool,
        { opacity: disabled ? 0.32 : pressed ? 0.55 : 1 },
      ]}
    >
      <Ionicons name={icon} size={23} color="#fff" />
      {caption && <Text style={s.caption}>{caption}</Text>}
    </Pressable>
  );
}

function Vine({ flip, colors }) {
  return (
    <View style={[s.wing, flip && { transform: [{ scaleX: -1 }] }]}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 110 52"
        preserveAspectRatio="none"
      >
        <Rect width="110" height="52" fill={colors.wing} />
        {[0, 1].map((i) => (
          <G key={i} transform={i ? "translate(0 52) scale(1 -1)" : undefined}>
            <Path
              d="M0 5 Q14 0 26 17 T53 16 T80 15 T110 16 M0 26 Q20 24 14 10 Q10 5 6 13 T14 20 M57 11 Q74 -4 75 10 Q72 18 66 10"
              stroke={colors.shadow}
              strokeWidth={5}
              fill="none"
            />
            <Path
              d="M0 5 Q14 0 26 17 T53 16 T80 15 T110 16 M0 26 Q20 24 14 10 Q10 5 6 13 T14 20 M57 11 Q74 -4 75 10 Q72 18 66 10"
              stroke={colors.vine}
              strokeWidth={2}
              fill="none"
            />
          </G>
        ))}
        {[31, 83].map((x) => (
          <G key={x} transform={`translate(${x} 26)`}>
            {[0, 60, 120, 180, 240, 300].map((r) => (
              <Path
                key={r}
                transform={`rotate(${r})`}
                d="M0 0 Q-9 -9 0 -14 Q9 -9 0 0"
                stroke={colors.outline}
                fill={colors.petals}
              />
            ))}
            <Circle r={4} fill="#F7DD85" stroke="#583446" />
          </G>
        ))}
      </Svg>
    </View>
  );
}
function Banner({ name, font, colors }) {
  return (
    <View
      style={[
        s.border,
        { borderColor: colors.outer, backgroundColor: colors.trim },
      ]}
    >
      <View
        style={[
          s.banner,
          { borderColor: colors.inner, backgroundColor: colors.background },
        ]}
      >
        <Vine colors={colors} />
        <Text
          adjustsFontSizeToFit
          numberOfLines={1}
          style={[s.name, font, { color: colors.text }]}
        >
          {name}
        </Text>
        <Vine flip colors={colors} />
      </View>
    </View>
  );
}

function ReadingSheet({ sheet, offsets, save, children }) {
  const scroll = React.useRef(null);
  const restored = React.useRef(false);
  const target = React.useRef(offsets.current[sheet.number] ?? 0).current;
  function record({ nativeEvent: e }) {
    if (!restored.current) return;
    const y = Math.max(
      0,
      Math.min(
        e.contentOffset.y,
        e.contentSize.height - e.layoutMeasurement.height,
      ),
    );
    if (Number.isFinite(y) && offsets.current[sheet.number] !== y) {
      offsets.current[sheet.number] = y;
      save?.(y);
    }
  }
  return (
    <ScrollView
      ref={scroll}
      nestedScrollEnabled
      directionalLockEnabled
      contentContainerStyle={s.sheet}
      onContentSizeChange={(_, height) => {
        if (restored.current || !height) return;
        restored.current = true;
        if (target > 0)
          scroll.current?.scrollTo({ y: target, animated: false });
      }}
      scrollEventThrottle={180}
      onScroll={record}
      onScrollEndDrag={record}
      onMomentumScrollEnd={record}
    >
      {children}
    </ScrollView>
  );
}

export default function Mushaf({
  surah,
  data,
  mode,
  star,
  openSearch,
  position,
  setPosition,
  zoom,
  setZoom,
  offsets,
}) {
  const nav = useNavigation();
  const { dark, switchMode, ready } = mode;
  const { width } = useWindowDimensions();
  const [loaded, failed] = useFonts({ AmiriQuran_400Regular });

  const pages = useMemo(() => groupPages(data), [data]);
  const page = pages[position];
  const save = React.useCallback(
    (y) => progress.save({ surah: surah.number, page: page.number, y, zoom }),
    [surah.number, page.number, zoom],
  );
  React.useEffect(() => {
    if (loaded || failed) save(offsets.current[page.number] ?? 0);
  }, [save, loaded, failed, page.number, offsets]);
  const initialPage = React.useRef(position).current;
  const fatiha = surah.number === 1;

  const size = Math.round(Math.min(38, Math.max(26, width / 13))) + zoom;
  const font = loaded ? { fontFamily: "AmiriQuran_400Regular" } : {};
  const ink = dark ? "#FBF6DF" : "#191918";
  const body = [
    font,
    {
      fontSize: size,
      lineHeight: Math.ceil(size * 1.98),
      color: ink,
      textAlign: "center",
      writingDirection: "rtl",
    },
  ];
  const shades = dark
    ? ["#101719", "#1B2527", "#1E292A", "#1B2527", "#101719"]
    : ["#E0DDD3", "#FAF9F0", "#FFFEFA", "#FBFAEF", "#D4D1C3"];
  return (
    <SafeAreaView style={s.shell}>
      <View style={s.top}>
        <Tool label="رجوع" icon="arrow-forward" onPress={() => nav.goBack()} />
        <View style={s.title}>
          <Text style={s.heading}>{surah.name}</Text>
          <Text style={s.detail}>
            الصفحة {ar(page.number)} • الجزء {ar(page.juz)}
          </Text>
        </View>
        {star}
        <Tool icon="search" label="بحث داخل السورة" onPress={openSearch} />
      </View>
      <LinearGradient
        colors={shades}
        locations={[0, 0.07, 0.5, 0.96, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={s.paper}
      >
        <PagerView
          style={s.paper}
          layoutDirection="rtl"
          orientation="horizontal"
          initialPage={initialPage}
          scrollEnabled={pages.length > 1}
          onPageSelected={({ nativeEvent }) =>
            setPosition(nativeEvent.position)
          }
        >
          {pages.map((sheet, index) => {
            const first = index === 0;
            const intro = first
              ? opening(surah.number, sheet.verses[0].text)
              : null;
            return (
              <View key={sheet.number} collapsable={false} style={s.leaf}>
                {Math.abs(index - position) <= 1 && (loaded || failed) && (
                  <ReadingSheet
                    sheet={sheet}
                    offsets={offsets}
                    save={index === position ? save : null}
                  >
                    <View style={s.content}>
                      {first && !fatiha && (
                        <Banner
                          name={surah.name}
                          font={font}
                          colors={mode.c.surahTitle}
                        />
                      )}
                      {!!intro?.heading && (
                        <Text style={body}>{intro.heading}</Text>
                      )}
                      <Text selectable style={body}>
                        {sheet.verses.map((a, i) => (
                          <Text key={a.numberInSurah}>
                            {(i === 0 && intro ? intro.body : a.text).trim()}
                            <Text
                              style={{ color: dark ? "#FFDB91" : "#752B50" }}
                            >
                              {loaded
                                ? "\u00a0\u06DD" + ar(a.numberInSurah) + " "
                                : " ﴿" + ar(a.numberInSurah) + "﴾ "}
                            </Text>
                          </Text>
                        ))}
                      </Text>
                    </View>
                  </ReadingSheet>
                )}
              </View>
            );
          })}
        </PagerView>
        <Text style={[s.number, { color: ink }]}>{ar(page.number)}</Text>
      </LinearGradient>
      <View style={s.bottom}>
        <Tool
          icon={dark ? "sunny" : "moon"}
          disabled={!ready}
          label="تبديل الوضع"
          caption={dark ? "الوضع الفاتح" : "الوضع الداكن"}
          onPress={switchMode}
        />
        <Tool
          icon="add-circle-outline"
          label="تكبير الخط"
          caption="تكبير"
          disabled={zoom >= 10}
          onPress={() => setZoom(zoom + 2)}
        />
        <Tool
          icon="remove-circle-outline"
          label="تصغير الخط"
          caption="تصغير"
          disabled={zoom <= -8}
          onPress={() => setZoom(zoom - 2)}
        />
      </View>
    </SafeAreaView>
  );
}
const row = {
  flexDirection: "row-reverse",
  alignItems: "center",
  justifyContent: "space-between",
};
const s = StyleSheet.create({
  shell: { flex: 1, backgroundColor: "#212121", direction: "ltr" },
  top: { ...row, paddingHorizontal: 6, paddingVertical: 8 },
  title: { flex: 1, paddingHorizontal: 4 },
  heading: { fontSize: 21, color: "#FFFFFF", textAlign: "right" },
  detail: { color: "#E3DFD7", textAlign: "right", fontSize: 14 },
  paper: { flex: 1 },
  sheet: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  content: { width: "100%", maxWidth: 720, alignSelf: "center" },
  border: {
    borderWidth: 1,
    padding: 2,
    marginBottom: 4,
  },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
  },
  wing: { flex: 1, height: 52 },
  name: {
    width: "48%",
    fontSize: 24,
    lineHeight: 52,
    height: 52,
    textAlign: "center",
  },
  leaf: { width: "100%", height: "100%" },
  number: { textAlign: "center", paddingVertical: 8, fontSize: 19 },
  bottom: {
    ...row,
    paddingHorizontal: 12,
    paddingVertical: 6,
    flexWrap: "wrap",
  },
  tool: {
    minHeight: 44,
    minWidth: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
    gap: 3,
  },
  caption: { color: "#FFFFFF", fontSize: 14 },
});
