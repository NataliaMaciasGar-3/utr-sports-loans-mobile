import { useState } from "react";
import { TextInput, StyleSheet } from "react-native";
import { colors } from "../utils/theme";
import { useEnsureVisible } from "./KeyboardAwareScroll";

export default function FocusInput({ error = false, value, style, onFocus, onBlur, ...props }) {
    const [focused, setFocused] = useState(false);
    const ensureVisible = useEnsureVisible();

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
        <TextInput
            value={value}
            placeholderTextColor="#9ca3af"
            onFocus={handleFocus}
            onBlur={handleBlur}
            style={[
                styles.input,
                value ? styles.filled : null,
                focused && styles.focused,
                error && styles.error,
                style,
            ]}
            {...props}
        />
    );
}

const styles = StyleSheet.create({
    input: {
        backgroundColor: "#fff",
        borderWidth: 1.5,
        borderColor: colors.fieldBorder,
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 16,
        fontWeight: "400",
        color: "#000",
    },
    filled: { fontWeight: "700" },
    focused: { borderColor: colors.red },
    error: { borderColor: colors.error },
});