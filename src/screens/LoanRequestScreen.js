import { useState } from "react";
import { View, Text, Pressable, ActivityIndicator, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import ScreenLayout from "../components/ScreenLayout";
import KeyboardAwareScroll from "../components/KeyboardAwareScroll";
import FocusInput from "../components/FocusInput";
import SelectField from "../components/SelectField";
import { createLoan } from "../services/loansService";
import { colors } from "../utils/theme";

const PLACES = ["Cancha 1 - Fútbol", "Cancha 2 - Torneo", "Gimnasio - Básquetbol", "Clase Educación Física"];
const OTHER = "__otro__";
const PLACE_OPTIONS = [
    ...PLACES.map((p) => ({ label: p, value: p })),
    { label: "Otro…", value: OTHER },
];

const formatDate = (value) =>
    value ? new Date(value).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" }) : "—";

export default function LoanRequestScreen({ route, navigation }) {
    const { item } = route.params;
    const max = item.disponibles;
    const soldOut = max < 1;

    const [cantidad, setCantidad] = useState("1");
    const [place, setPlace] = useState("");
    const [customPlace, setCustomPlace] = useState("");
    const [accepted, setAccepted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});
    const [created, setCreated] = useState(null); // respuesta de la API al crear

    const isOther = place === OTHER;
    const finalPlace = isOther ? customPlace.trim() : place;

    const clearFieldError = (name) => setFieldErrors((prev) => ({ ...prev, [name]: "" }));

    // Solo dígitos (sin signo ni decimales) y nunca por encima del stock disponible
    const handleQuantityChange = (text) => {
        const digits = text.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
        setCantidad(digits === "" ? "" : String(Math.min(Number(digits), max)));
        clearFieldError("cantidad");
    };

    // Al salir del campo, vacío o 0 vuelven a 1
    const handleQuantityBlur = () => {
        if (!cantidad || Number(cantidad) < 1) setCantidad("1");
    };

    const handleStep = (delta) => {
        const next = Math.min(max, Math.max(1, (Number(cantidad) || 1) + delta));
        setCantidad(String(next));
        clearFieldError("cantidad");
    };
    const handlePlaceChange = (value) => {
        setPlace(value);
        clearFieldError("canchaOActividad");
    };
    const handleCustomPlaceChange = (text) => {
        setCustomPlace(text);
        clearFieldError("canchaOActividad");
    };
    const handleToggleAccepted = () => {
        setAccepted((a) => !a);
        clearFieldError("accepted");
    };

    const validate = () => {
        const errors = {};
        const qty = Number(cantidad);
        if (!qty || qty < 1) errors.cantidad = "Indica al menos 1 unidad";
        else if (qty > max) errors.cantidad = `Máximo ${max} unidades disponibles`;
        if (!place) errors.canchaOActividad = "Selecciona la cancha o actividad";
        else if (isOther && !customPlace.trim()) errors.canchaOActividad = "Escribe la cancha o actividad";
        if (!accepted) errors.accepted = "Debes aceptar el compromiso";
        return errors;
    };

    const handleSubmit = async () => {
        setError("");
        const errors = validate();
        setFieldErrors(errors);
        if (Object.keys(errors).length) return;

        setLoading(true);
        try {
            const loan = await createLoan({
                itemId: item.id,
                cantidad: Number(cantidad),
                canchaOActividad: finalPlace,
            });
            setCreated(loan);
        } catch (err) {
            if (err.errors?.length) {
                setFieldErrors(Object.fromEntries(err.errors.map((x) => [x.campo, x.mensaje])));
            } else {
                setError(err.message); // por ejemplo 409: sin stock suficiente
            }
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => navigation.goBack();
    const handleGoToLoans = () => navigation.navigate("MainTabs", { screen: "Loans" });

    // ----- Vista de confirmación -----
    if (created) {
        return (
            <ScreenLayout>
                <KeyboardAwareScroll contentContainerStyle={styles.success}>
                    <View style={styles.successIcon}>
                        <Ionicons name="checkmark" size={36} color="#047857" />
                    </View>
                    <Text style={styles.successTitle}>¡Vale confirmado!</Text>
                    <Text style={styles.successText}>
                        Presenta este folio en la ventanilla de Coordinación Deportiva para recoger tu material.
                    </Text>

                    <View style={styles.summary}>
                        <SummaryRow label="Folio de préstamo" value={`#${created.loanId}`} bold />
                        <SummaryRow label="Material" value={`${cantidad}x ${item.nombre}`} />
                        <SummaryRow label="Cancha o actividad" value={finalPlace} />
                        <SummaryRow label="Hora de salida" value={formatDate(created.horaSalida)} />
                    </View>

                    <View style={styles.successActions}>
                        <Pressable
                            style={({ pressed }) => [styles.primary, pressed && styles.primaryPressed]}
                            onPress={handleGoToLoans}
                        >
                            <Text style={styles.primaryText}>Ver mis préstamos</Text>
                        </Pressable>
                        <Pressable
                            style={({ pressed }) => [styles.secondary, pressed && styles.secondaryPressed]}
                            onPress={handleCancel}
                        >
                            <Text style={styles.secondaryText}>Seguir explorando</Text>
                        </Pressable>
                    </View>
                </KeyboardAwareScroll>
            </ScreenLayout>
        );
    }

    // Formulario
    return (
        <ScreenLayout back>
            <KeyboardAwareScroll contentContainerStyle={styles.container}>
                <Text style={styles.title}>Solicitar préstamo</Text>
                <Text style={styles.subtitle}>Completa los datos para solicitar el préstamo del material deportivo.</Text>

                <View style={styles.itemCard}>
                    <Text style={styles.itemMeta}>{item.codigo} · {item.deporte}</Text>
                    <Text style={styles.itemName}>{item.nombre}</Text>
                    <Text style={styles.itemStock}>
                        {item.disponibles} unidades disponibles · Estado: {item.estadoFisico}
                    </Text>
                </View>

                {error ? (
                    <View style={styles.alert}>
                        <Text style={styles.alertText}>⚠ {error}</Text>
                    </View>
                ) : null}

                <View style={styles.field}>
                    <View style={styles.labelRow}>
                        <Text style={styles.label}>Cantidad solicitada *</Text>
                        <Text style={styles.hint}>Máximo {max}</Text>
                    </View>
                    <View style={styles.stepper}>
                        <Pressable
                            style={({ pressed }) => [
                                styles.stepBtn,
                                pressed && styles.secondaryPressed,
                                (Number(cantidad) <= 1 || soldOut) && styles.disabled,
                            ]}
                            onPress={() => handleStep(-1)}
                            disabled={Number(cantidad) <= 1 || soldOut}
                            accessibilityLabel="Restar"
                        >
                            <Ionicons name="remove" size={22} color={colors.text} />
                        </Pressable>

                        <FocusInput
                            style={styles.stepInput}
                            value={cantidad}
                            onChangeText={handleQuantityChange}
                            onBlur={handleQuantityBlur}
                            keyboardType="number-pad"
                            maxLength={String(max).length}
                            error={Boolean(fieldErrors.cantidad)}
                        />

                        <Pressable
                            style={({ pressed }) => [
                                styles.stepBtn,
                                pressed && styles.secondaryPressed,
                                (Number(cantidad) >= max || soldOut) && styles.disabled,
                            ]}
                            onPress={() => handleStep(1)}
                            disabled={Number(cantidad) >= max || soldOut}
                            accessibilityLabel="Sumar"
                        >
                            <Ionicons name="add" size={22} color={colors.text} />
                        </Pressable>
                    </View>
                    {fieldErrors.cantidad ? <Text style={styles.error}>{fieldErrors.cantidad}</Text> : null}
                </View>

                <View style={styles.field}>
                    <Text style={styles.label}>Cancha o actividad *</Text>
                    <SelectField
                        title="Cancha o actividad"
                        value={place}
                        options={PLACE_OPTIONS}
                        onChange={handlePlaceChange}
                        error={Boolean(fieldErrors.canchaOActividad) && !isOther}
                    />
                    {isOther && (
                        <FocusInput
                            placeholder="Ej. Torneo interfacultades"
                            value={customPlace}
                            onChangeText={handleCustomPlaceChange}
                            error={Boolean(fieldErrors.canchaOActividad)}
                            autoFocus
                        />
                    )}
                    {fieldErrors.canchaOActividad ? <Text style={styles.error}>{fieldErrors.canchaOActividad}</Text> : null}
                </View>

                <Pressable style={styles.commitment} onPress={handleToggleAccepted}>
                    <Text style={styles.commitTitle}>Cuida el equipo, comparte el juego.</Text>
                    <View style={styles.commitRow}>
                        <Ionicons
                            name={accepted ? "checkbox" : "square-outline"}
                            size={26}
                            color={accepted ? colors.red : colors.muted}
                        />
                        <Text style={styles.commitText}>
                            Me comprometo a cuidar el material y devolverlo en bodega al finalizar la actividad.
                        </Text>
                    </View>
                </Pressable>
                {fieldErrors.accepted ? <Text style={styles.error}>{fieldErrors.accepted}</Text> : null}

                <Pressable
                    style={({ pressed }) => [styles.primary, pressed && styles.primaryPressed, loading && styles.disabled]}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Confirmar préstamo</Text>}
                </Pressable>
                <Pressable
                    style={({ pressed }) => [styles.secondary, pressed && styles.secondaryPressed, loading && styles.disabled]}
                    onPress={handleCancel}
                    disabled={loading}
                >
                    <Text style={styles.secondaryText}>Cancelar</Text>
                </Pressable>
            </KeyboardAwareScroll>
        </ScreenLayout>
    );
}

function SummaryRow({ label, value, bold }) {
    return (
        <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>{label}</Text>
            <Text style={[styles.summaryValue, bold && { fontSize: 16, fontWeight: "800" }]}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { padding: 20, gap: 16 },
    title: { fontSize: 28, fontWeight: "800", color: colors.text },
    subtitle: { fontSize: 14, color: colors.muted, marginTop: -8 },

    itemCard: {
        backgroundColor: "#fff", borderRadius: 14, borderWidth: 1, borderColor: colors.border,
        padding: 16, gap: 4,
    },
    itemMeta: { fontSize: 13, color: colors.muted },
    itemName: { fontSize: 22, fontWeight: "700", color: colors.text },
    itemStock: { fontSize: 14, color: "#047857" },

    alert: { padding: 12, borderRadius: 10, backgroundColor: colors.redSoft, borderWidth: 1, borderColor: "#f5b5c0" },
    alertText: { color: colors.error, fontSize: 13 },

    field: { gap: 8 },
    labelRow: { flexDirection: "row", justifyContent: "space-between" },
    label: { fontSize: 14, fontWeight: "600", color: "#000" },
    hint: { fontSize: 12, color: colors.muted },
    error: { fontSize: 12, color: colors.error },

    stepper: { flexDirection: "row", gap: 8, alignItems: "stretch" },
    stepBtn: {
        width: 48, borderRadius: 10, borderWidth: 1, borderColor: "#cbd5e1",
        backgroundColor: "#fff", alignItems: "center", justifyContent: "center",
    },
    stepInput: { flex: 1, textAlign: "center" },

    commitment: { backgroundColor: "#eef2f7", borderRadius: 12, padding: 14, gap: 10 },
    commitTitle: { fontSize: 14, fontWeight: "700", color: colors.text },
    commitRow: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
    commitText: { flex: 1, fontSize: 13, color: colors.muted, lineHeight: 19 },

    // Los dos botones comparten alto, forma y borde para verse del mismo tamaño
    primary: {
        alignSelf: "stretch",
        minHeight: 52,
        paddingHorizontal: 20,
        borderRadius: 10,
        backgroundColor: colors.red,
        borderWidth: 1,
        borderColor: colors.red,
        alignItems: "center",
        justifyContent: "center",
    },
    primaryPressed: { backgroundColor: colors.redDark, borderColor: colors.redDark },
    primaryText: { color: "#fff", fontSize: 16, fontWeight: "700", textAlign: "center" },
    secondary: {
        alignSelf: "stretch",
        minHeight: 52,
        paddingHorizontal: 20,
        borderRadius: 10,
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: "#cbd5e1",
        alignItems: "center",
        justifyContent: "center",
    },
    secondaryPressed: { backgroundColor: "#f1f5f9" },
    secondaryText: { color: colors.text, fontSize: 16, fontWeight: "700", textAlign: "center" },
    disabled: { opacity: 0.6 },

    // Confirmación
    success: { padding: 24, gap: 16, alignItems: "center" },
    successText: { fontSize: 14, color: colors.muted, textAlign: "center", lineHeight: 21, paddingHorizontal: 8 },
    successActions: { alignSelf: "stretch", gap: 12, marginTop: 8 },
    successIcon: {
        width: 64, height: 64, borderRadius: 32, backgroundColor: "#d1fae5",
        alignItems: "center", justifyContent: "center", marginTop: 12,
    },
    successTitle: { fontSize: 26, fontWeight: "800", color: colors.text },
    summary: {
        alignSelf: "stretch", backgroundColor: "#fff", borderRadius: 14,
        borderWidth: 1, borderColor: colors.border, padding: 18, gap: 14,
    },
    summaryRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 16 },
    summaryLabel: { fontSize: 14, color: colors.muted, flexShrink: 0 },
    summaryValue: { fontSize: 14, fontWeight: "700", color: colors.text, lineHeight: 20, flex: 1, textAlign: "right" },
});