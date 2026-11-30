import { useContext, useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../utils/theme";
import { EnsureVisibleContext } from "./AuthScreenLayout";

export default function AuthInput({ label, error, secure = false, style, onFocus, onBlur, ...inputProps }) {
    const [hidden, setHidden] = useState(secure);
    const [focused, setFocused] = useState(false);
    const ensureVisible = useContext(EnsureVisibleContext);
    const hasValue = Boolean(inputProps.value);

    const handleToggleHidden = () => setHidden((h) => !h);
    const handleFocus = (e) => {
        setFocused(true);
        ensureVisible();
        onFocus?.(e);
    };
    const handleBlur = (e) => {
        setFocused(false);
        onBlur?.(e);
    };

    return (
        <View style={styles.field}>
            <Text style={styles.label}>{label}</Text>

            <View style={[styles.box, focused && styles.boxFocused, error && styles.boxError]}>
                <TextInput
                    style={[styles.input, hasValue && styles.inputFilled, style]}
                    placeholderTextColor="#9ca3af"
                    secureTextEntry={hidden}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    {...inputProps}
                />
                {secure && (
                    <Pressable onPress={handleToggleHidden} hitSlop={10} accessibilityLabel="Mostrar u ocultar contraseña">
                        <Ionicons name={hidden ? "eye-outline" : "eye-off-outline"} size={22} color={colors.muted} />
                    </Pressable>
                )}
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
    );
}

const styles = StyleSheet.create({
    field: { gap: 6 },
    label: { fontSize: 13, fontWeight: "600", color: "#000" },
    box: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1.5,
        borderColor: colors.fieldBorder,
        borderRadius: 10,
        backgroundColor: "#fff",
        paddingHorizontal: 14,
    },
    boxFocused: { borderColor: colors.red },
    boxError: { borderColor: colors.error },
    input: { flex: 1, paddingVertical: 13, fontSize: 15, fontWeight: "400", color: "#000" },
    inputFilled: { fontWeight: "700" },
    error: { fontSize: 12, color: colors.error },
});