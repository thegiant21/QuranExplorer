import React, { createContext, useContext, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  TextInput,
  ActivityIndicator,
  StyleSheet,
  StatusBar,
  Image,
  Keyboard,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import {
  NavigationContainer,
  useNavigation,
  useFocusEffect,
  DarkTheme,
  DefaultTheme,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Ionicons from "@expo/vector-icons/Ionicons";
import { lightColors, darkColors } from "./src/theme";
import { progress, useFavorites, useQuran, useAppearance } from "./src/hooks";
import { search, clean } from "./src/helpers";
import Mushaf from "./src/Mushaf";
import localIndex from "./src/indexData.json";

const Stack = createNativeStackNavigator();
const Appearance = createContext(null);
const Library = createContext(null);
const ar = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
const nameOf = (s) => s.name.replace(/^\S+\s+/, "");
const meta = (s) =>
  (s.revelationType === "Meccan" ? "مكية" : "مدنية") +
  "   •   عدد الآيات " +
  ar(s.numberOfAyahs);
const pressed = ({ pressed }) => ({ opacity: pressed ? 0.6 : 1 });

function Action({ icon, label, onPress, dark = false }) {
  const { s, c } = useContext(Appearance);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={(p) => [s.action, dark && s.dark, pressed(p)]}
    >
      <Ionicons name={icon} color={dark ? c.gold : c.green} size={20} />
      <Text style={[s.label, dark && s.light]}>{label}</Text>
    </Pressable>
  );
}
function Page({ title, children }) {
  const { s, c, dark, ready, switchMode } = useContext(Appearance);
  const nav = useNavigation();
  return (
    <SafeAreaView style={s.page}>
      <Pressable
        accessibilityRole="button"
        disabled={!ready}
        onPress={switchMode}
        accessibilityLabel={dark ? "تفعيل الوضع الفاتح" : "تفعيل الوضع الداكن"}
        style={(p) => [s.mode, pressed(p)]}
      >
        <Ionicons name={dark ? "sunny" : "moon"} color={c.paper} size={25} />
        <Text style={s.modeText}>
          {dark ? "تفعيل الوضع الفاتح" : "تفعيل الوضع الداكن"}
        </Text>
      </Pressable>
      {title && (
        <View style={s.bar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="رجوع"
            hitSlop={10}
            onPress={() => nav.goBack()}
          >
            <Ionicons name="arrow-forward" size={26} color={c.pine} />
          </Pressable>
          <Text style={[s.heading, s.fill]}>{title}</Text>
        </View>
      )}
      {children}
    </SafeAreaView>
  );
}
function Star({ id, onBlack = false }) {
  const { s, c } = useContext(Appearance);
  const { ids, change, ready } = useContext(Library);
  const saved = ids.includes(id);
  return (
    <Pressable
      style={s.star}
      accessibilityRole="button"
      disabled={!ready}
      accessibilityLabel={saved ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
      onPress={() => change(id)}
    >
      <Ionicons
        name={saved ? "bookmark" : "bookmark-outline"}
        size={24}
        color={
          onBlack ? (saved ? "#FFDA88" : "#FFFFFF") : ready ? c.green : c.line
        }
      />
    </Pressable>
  );
}
function SurahRow({ item }) {
  const { s, c } = useContext(Appearance);
  const nav = useNavigation();
  return (
    <View style={s.card}>
      <Pressable
        accessibilityRole="button"
        style={(p) => [s.open, pressed(p)]}
        onPress={() => nav.navigate("Reader", { surah: item })}
      >
        <View style={s.badge}>
          <Text style={s.label}>{ar(item.number)}</Text>
        </View>
        <View style={s.fill}>
          <Text style={s.name}>{nameOf(item)}</Text>
          <Text style={s.note}>{meta(item)}</Text>
        </View>
      </Pressable>
      <Star id={item.number} />
    </View>
  );
}
function Directory({ items, empty, header }) {
  const { s, c } = useContext(Appearance);
  return (
    <FlatList
      data={items}
      keyExtractor={(item) => String(item.number)}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={s.list}
      ListHeaderComponent={header}
      ListEmptyComponent={<Text style={s.center}>{empty}</Text>}
      renderItem={({ item }) => <SurahRow item={item} />}
    />
  );
}
function Home({ navigation }) {
  const [last, setLast] = useState(null);
  useFocusEffect(
    React.useCallback(() => {
      let active = true;
      progress.read().then((point) => {
        if (active) setLast(point);
      });
      return () => {
        active = false;
      };
    }, []),
  );
  const { s, c } = useContext(Appearance);
  const { list, loading, error, retry } = useContext(Library);
  return (
    <Page>
      <Directory
        items={list}
        header={
          <View style={s.gap}>
            <View style={s.hero}>
              <Ionicons name="book-outline" color={c.gold} size={44} />
              <View>
                <Text style={s.title}>آيــات</Text>
                <Text style={s.light}>تصفّح القرآن الكريم</Text>
              </View>
            </View>
            {last && (
              <Pressable
                accessibilityRole="button"
                style={(p) => [s.resume, pressed(p)]}
                onPress={() =>
                  navigation.navigate("Reader", {
                    surah: list[last.surah - 1],
                    resume: last,
                  })
                }
              >
                <Ionicons name="bookmarks" size={27} color={c.green} />
                <View style={s.fill}>
                  <Text style={[s.label, { textAlign: "right" }]}>
                    متابعة القراءة
                  </Text>
                  <Text style={s.name}>
                    {nameOf(list[last.surah - 1])} · صفحة {ar(last.page)}
                  </Text>
                </View>
                <Ionicons name="chevron-back" size={22} color={c.green} />
              </Pressable>
            )}
            <View style={s.row}>
              <Action
                dark
                icon="search"
                label="البحث"
                onPress={() => navigation.navigate("Search")}
              />
              <Action
                icon="bookmark-outline"
                label="المفضلة"
                onPress={() => navigation.navigate("Favorites")}
              />
            </View>
            {loading && <ActivityIndicator color={c.green} />}
            {error && (
              <Action
                icon="refresh"
                label="الفهرس المحلي • إعادة الاتصال"
                onPress={retry}
              />
            )}
            <Text style={s.heading}>فهرس السور</Text>
          </View>
        }
      />
    </Page>
  );
}
function Favorites() {
  const { s, c } = useContext(Appearance);
  const { list, ids, ready } = useContext(Library);
  return (
    <Page title="المفضلة">
      <Directory
        items={ids.map((id) => list[id - 1])}
        empty={
          ready
            ? "لم تحفظ أي سورة بعد. اضغط رمز الحفظ بجانب السورة لإضافتها هنا."
            : "المفضلة غير متاحة حاليًا."
        }
      />
    </Page>
  );
}
function Search() {
  const { s, c } = useContext(Appearance);
  const { list } = useContext(Library);
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  function submit() {
    Keyboard.dismiss();
    setResult(search(list, input));
  }
  return (
    <Page title="البحث عن سورة">
      <View style={s.row}>
        <TextInput
          style={s.input}
          keyboardAppearance={c === darkColors ? "dark" : "light"}
          selectionColor={c.green}
          placeholderTextColor={c.muted}
          placeholder="مثلاً البقرة أو ٢"
          value={input}
          accessibilityLabel="اسم السورة أو رقمها"
          maxLength={60}
          returnKeyType="search"
          onChangeText={(v) => {
            setInput(v);
            setResult(null);
          }}
          onSubmitEditing={submit}
        />
        <View>
          <Action dark icon="search" label="بحث" onPress={submit} />
        </View>
      </View>
      {result?.error ? (
        <Text style={s.error}>{result.error}</Text>
      ) : (
        <Directory
          items={result?.items ?? []}
          empty={
            result
              ? "لا توجد سورة مطابقة."
              : "ابحث بالاسم أو بالرقم من ١ إلى ١١٤."
          }
        />
      )}
    </Page>
  );
}
function Reader({ route }) {
  const mode = useContext(Appearance);
  const { s, c } = mode;
  const { surah } = route.params;
  const { loading, error, data, retry } = useQuran(surah.number);
  const { resume } = route.params;
  const [selected, setPosition] = useState(null);
  const [zoom, setZoom] = useState(resume?.zoom ?? 0);
  const offsets = React.useRef(resume ? { [resume.page]: resume.y } : {});
  const position =
    selected ??
    Math.max(0, [...new Set(data?.map((a) => a.page))].indexOf(resume?.page));
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  if (loading || error)
    return (
      <Page title={surah.name}>
        {loading ? (
          <ActivityIndicator size="large" color={c.green} />
        ) : (
          <View style={s.gap}>
            <Text style={s.error}>
              تعذّر تحميل الآيات. تحقّق من اتصالك بالإنترنت.
            </Text>
            <Action icon="refresh" label="إعادة المحاولة" onPress={retry} />
          </View>
        )}
      </Page>
    );
  if (!searching)
    return (
      <Mushaf
        mode={mode}
        surah={surah}
        data={data}
        zoom={zoom}
        setZoom={setZoom}
        offsets={offsets}
        position={position}
        setPosition={setPosition}
        openSearch={() => setSearching(true)}
        star={<Star id={surah.number} onBlack />}
      />
    );
  const matches = data.filter((a) => clean(a.text).includes(clean(query)));
  return (
    <SafeAreaView style={s.page}>
      <View style={s.bar}>
        <Pressable
          onPress={() => setSearching(false)}
          accessibilityLabel="عودة للقراءة"
          hitSlop={12}
        >
          <Ionicons name="close" color={c.pine} size={28} />
        </Pressable>
        <TextInput
          autoFocus
          style={s.input}
          placeholder="بحث داخل السورة"
          accessibilityLabel="بحث داخل السورة"
          placeholderTextColor={c.muted}
          value={query}
          onChangeText={setQuery}
        />
      </View>
      <FlatList
        data={matches}
        keyExtractor={(a) => String(a.numberInSurah)}
        contentContainerStyle={s.list}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListEmptyComponent={<Text style={s.center}>لا توجد آيات مطابقة.</Text>}
        renderItem={({ item }) => (
          <Pressable
            style={s.verse}
            onPress={() => {
              setPosition(
                [...new Set(data.map((a) => a.page))].indexOf(item.page),
              );
              setSearching(false);
            }}
          >
            <Text style={s.resultNumber}>
              الآية {ar(item.numberInSurah)} • صفحة {ar(item.page)}
            </Text>
            <Text style={s.ayah}>{item.text}</Text>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}
export default function App() {
  const mode = useAppearance();
  const palette = mode.dark ? night : day;
  const { c } = palette;
  const index = useQuran();
  const favorites = useFavorites();
  const [opening, setOpening] = useState(true);
  React.useEffect(() => {
    const timer = setTimeout(() => setOpening(false), 1800);
    return () => clearTimeout(timer);
  }, []);

  if (opening) {
    return (
      <View style={intro.screen}>
        <StatusBar barStyle="light-content" />
        <Image
          source={require("./assets/splash.png")}
          resizeMode="contain"
          accessibilityLabel="مصحف على حامل خشبي"
          style={intro.image}
        />
        <Text style={intro.name}>آيات</Text>
        <Text style={intro.caption}>مستكشف القرآن الكريم</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <Appearance.Provider value={{ ...palette, ...mode }}>
        <StatusBar barStyle={mode.dark ? "light-content" : "dark-content"} />
        <Library.Provider
          value={{ ...index, ...favorites, list: index.data ?? localIndex }}
        >
          <NavigationContainer theme={mode.dark ? DarkTheme : DefaultTheme}>
            <Stack.Navigator
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: c.paper },
              }}
            >
              <Stack.Screen name="Home" component={Home} />
              <Stack.Screen name="Search" component={Search} />
              <Stack.Screen name="Favorites" component={Favorites} />
              <Stack.Screen
                name="Reader"
                options={{ gestureEnabled: false }}
                component={Reader}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </Library.Provider>
      </Appearance.Provider>
    </SafeAreaProvider>
  );
}

function makeStyles(c) {
  const field = {
    backgroundColor: c.white,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: c.line,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 17,
    color: c.pine,
    textAlign: "right",
    minHeight: 52,
  };
  const horizontal = {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
  };
  return StyleSheet.create({
    resume: {
      ...horizontal,
      backgroundColor: c.mint,
      padding: 15,
      borderRadius: 18,
    },
    mode: {
      ...horizontal,
      justifyContent: "center",
      backgroundColor: c.green,
      borderRadius: 16,
      minHeight: 54,
      paddingVertical: 8,
      paddingHorizontal: 12,
      marginBottom: 6,
    },
    modeText: {
      flexShrink: 1,
      color: c.paper,
      fontSize: 19,
      fontWeight: "bold",
      textAlign: "center",
    },
    page: {
      flex: 1,
      backgroundColor: c.paper,
      paddingHorizontal: 18,
      paddingTop: 10,
      direction: "ltr",
    },
    fill: { flex: 1 },
    row: horizontal,
    gap: { gap: 14 },
    list: { gap: 10, paddingBottom: 28, paddingTop: 10 },
    bar: { ...horizontal, paddingVertical: 10 },
    hero: {
      ...horizontal,
      justifyContent: "space-between",
      backgroundColor: c.banner,
      padding: 24,
      borderRadius: 24,
    },
    title: {
      color: c.gold,
      fontSize: 38,
      fontWeight: "700",
      textAlign: "right",
    },
    light: { color: c.onBanner, fontSize: 16, textAlign: "right" },
    action: {
      ...horizontal,
      backgroundColor: c.mint,
      justifyContent: "center",
      borderRadius: 15,
      minHeight: 52,
      flexGrow: 1,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    dark: { backgroundColor: c.banner },
    label: { fontSize: 16, fontWeight: "700", color: c.green },
    heading: {
      color: c.pine,
      fontSize: 23,
      fontWeight: "bold",
      textAlign: "right",
    },
    card: {
      ...horizontal,
      backgroundColor: c.white,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: c.line,
      paddingHorizontal: 12,
    },
    open: { ...horizontal, flex: 1, paddingVertical: 13 },
    star: {
      width: 44,
      height: 44,
      alignItems: "center",
      justifyContent: "center",
    },
    badge: {
      width: 44,
      height: 44,
      borderRadius: 16,
      backgroundColor: c.mint,
      alignItems: "center",
      justifyContent: "center",
    },
    name: { fontSize: 23, color: c.pine, textAlign: "right", marginBottom: 3 },
    note: { fontSize: 14, color: c.muted, textAlign: "right" },
    center: {
      textAlign: "center",
      fontSize: 16,
      color: c.muted,
      marginTop: 34,
      lineHeight: 28,
    },
    input: { ...field, flex: 1 },
    inputReader: field,
    error: {
      textAlign: "right",
      color: c.error,
      paddingVertical: 12,
      fontSize: 16,
    },
    verse: { backgroundColor: c.white, borderRadius: 18, padding: 12, gap: 6 },
    marker: { color: c.number, fontSize: 32, fontWeight: "bold" },
    resultNumber: {
      color: c.number,
      fontSize: 24,
      fontWeight: "bold",
      textAlign: "right",
    },
    ayah: {
      fontSize: 34,
      lineHeight: 68,
      textAlign: "right",
      writingDirection: "rtl",
      color: c.pine,
    },
  });
}
const day = { c: lightColors, s: makeStyles(lightColors) };
const night = { c: darkColors, s: makeStyles(darkColors) };

const intro = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: lightColors.banner,
  },
  image: { width: "72%", height: "43%", maxWidth: 310, maxHeight: 310 },
  name: {
    color: lightColors.gold,
    fontSize: 44,
    fontWeight: "bold",
    marginTop: 16,
  },
  caption: { color: lightColors.onBanner, fontSize: 19, marginTop: 4 },
});
