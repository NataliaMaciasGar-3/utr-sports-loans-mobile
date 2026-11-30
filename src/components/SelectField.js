import { useState } from "react";
import { View, Text, Pressable, Modal, FlatList, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../utils/theme";

// options: [{ label, value }]
export default function SelectField({ value, options, onChange, title, placeholder = "Selecciona una opción", error = false }) {
    const [open, setOpen] = useState(false);
    const insets = useSafeAreaInsets();
    const selected = options.find((o) => o.value === value);

    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);
    const handlePick = (optionValue) => {
        onChange(optionValue);
        setOpen(false);
    };

    return (
        <>
            <Pressable onPress={handleOpen} style={[styles.box, open && styles.boxOpen, error && styles.boxError]}>
                <Text style={[styles.text, !selected && styles.placeholder]} numberOfLines={1}>
                    {selected ? selected.label : placeholder}
                </Text>
                <Ionicons name="chevron-down" size={20} color={colors.text} />
            </Pressable>

            <Modal visible={open} transparent animationType="fade" statusBarTranslucent onRequestClose={handleClose}>
                <Pressable style={styles.overlay} onPress={handleClose}>
                    <Pressable style={[styles.sheet, { paddingBottom: insets.bottom + 12 }]} onPress={() => { }}>
                        <Text style={styles.sheetTitle}>{title}</Text>
                        <FlatList
                            data={options}
                            keyExtractor={(o) => o.value}
                            style={{ maxHeight: 340 }}
                            renderItem={({ item: o }) => {
                                const active = o.value === value;
                                return (
                                    <Pressable
                                        style={({ pressed }) => [styles.option, (pressed || active) && styles.optionActive]}
                                        onPress={() => handlePick(o.value)}
                                    >
                                        <Text style={[styles.optionText, active && styles.optionTextActive]}>{o.label}</Text>
                                        {active && <Ionicons name="checkmark" size={20} color={colors.red} />}
                                    </Pressable>
                                );
                            }}
                        />
                    </Pressable>
                </Pressable>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    box: {
        flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8,
        backgroundColor: "#fff", borderWidth: 1.5, borderColor: colors.fieldBorder,
        borderRadius: 10, paddingHorizontal: 14, paddingVertical: 14,
    },
    boxOpen: { borderColor: colors.red },
    boxError: { borderColor: colors.error },
    text: { flex: 1, fontSize: 16, fontWeight: "700", color: "#000" },
    placeholder: { fontWeight: "400", color: "#9ca3af" },

    overlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(15,23,42,0.55)" },
    sheet: { backgroundColor: "#fff", borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingTop: 18 },
    sheetTitle: { fontSize: 16, fontWeight: "800", color: colors.text, paddingHorizontal: 20, marginBottom: 8 },
    option: {
        flexDirection: "row", alignItems: "center", justifyContent: "space-between",
        paddingHorizontal: 20, paddingVertical: 15,
    },
    optionActive: { backgroundColor: colors.redSoft },
    optionText: { fontSize: 16, color: colors.text },
    optionTextActive: { fontWeight: "700", color: colors.red },
});