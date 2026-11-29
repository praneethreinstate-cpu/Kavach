
import { useEffect, useState } from "react";

import {
  View,
  Text,
  Image,
  Modal,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
  X,
  FileText,
  Download,
  ShieldCheck,
} from "lucide-react-native";

import { File } from "expo-file-system";
import * as Sharing from "expo-sharing";

import { COLORS } from "../constants/colors";

type PreviewFile = {
  id: string;
  name: string;
  size: number;
  type: string;
  folder: string;
  date: string;
  uri?: string;
};

type FilePreviewProps = {
  file: PreviewFile | null;
  onClose: () => void;
};

function formatSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FilePreview({
  file,
  onClose,
}: FilePreviewProps) {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isImage =
    file?.type.startsWith("image/") ||
    /\.(jpg|jpeg|png|webp)$/i.test(
      file?.name ?? ""
    );

  const isText =
    file?.type.startsWith("text/") ||
    /\.(txt|csv|json|md)$/i.test(
      file?.name ?? ""
    );

  // Read text file content

  useEffect(() => {
    let cancelled = false;

    setContent("");
    setError("");
    setLoading(false);

    if (!file?.uri || !isText) {
      return;
    }

    const readFile = async () => {
      setLoading(true);

      try {
        const localFile = new File(file.uri!);

        if (!localFile.exists) {
          throw new Error("File unavailable.");
        }

        if (localFile.size > 1024 * 1024) {
          throw new Error(
            "Text preview supports files up to 1 MB."
          );
        }

        const text = await localFile.text();

        if (!cancelled) {
          setContent(text);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to read this file."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    readFile();

    return () => {
      cancelled = true;
    };
  }, [file, isText]);

  // Export file

  const handleExport = async () => {
    if (!file?.uri) {
      Alert.alert(
        "Demo file",
        "This sample file cannot be exported."
      );
      return;
    }

    try {
      const available =
        await Sharing.isAvailableAsync();

      if (!available) {
        Alert.alert(
          "Unavailable",
          "File sharing is unavailable."
        );
        return;
      }

      await Sharing.shareAsync(file.uri, {
        mimeType: file.type,
        dialogTitle: "Export file",
      });
    } catch {
      Alert.alert(
        "Export failed",
        "Unable to export this file."
      );
    }
  };

  if (!file) {
    return null;
  }

  return (
    <Modal
      visible={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.safeArea}>

        {/* Header */}

        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.overline}>
              KAVACH / YOUR VAULT
            </Text>

            <Text style={styles.headerTitle}>
              File Preview
            </Text>
          </View>

          <Pressable
            style={styles.closeButton}
            onPress={onClose}
            accessibilityLabel="Close preview"
            accessibilityRole="button"
          >
            <X size={24} color={COLORS.primary} />
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >

          {/* File Information */}

          <View style={styles.fileInfo}>
            <View style={styles.fileIcon}>
              <FileText
                size={30}
                color={COLORS.gold}
                strokeWidth={1.5}
              />
            </View>

            <View style={styles.fileDetails}>
              <Text style={styles.fileName}>
                {file.name}
              </Text>

              <Text style={styles.fileMeta}>
                {file.folder} · {formatSize(file.size)}
              </Text>

              <Text style={styles.fileMeta}>
                {file.date}
              </Text>
            </View>
          </View>

          {/* Preview Content */}

          <View style={styles.previewBox}>
            <Text style={styles.overline}>
              DOCUMENT PREVIEW
            </Text>

            {!file.uri ? (
              <View style={styles.emptyPreview}>
                <FileText
                  size={60}
                  color={COLORS.gold}
                  strokeWidth={1}
                />

                <Text style={styles.emptyTitle}>
                  Sample file
                </Text>

                <Text style={styles.description}>
                  Upload a test file to view its content.
                </Text>
              </View>
            ) : loading ? (
              <ActivityIndicator
                size="large"
                color={COLORS.gold}
                style={styles.loader}
              />
            ) : error ? (
              <Text style={styles.errorText}>
                {error}
              </Text>
            ) : isImage ? (
              <Image
                source={{ uri: file.uri }}
                style={styles.image}
                resizeMode="contain"
                accessibilityLabel={file.name}
                onError={() =>
                  setError("Unable to display this image.")
                }
              />
            ) : isText ? (
              <Text
                selectable
                style={styles.textContent}
              >
                {content || "This file is empty."}
              </Text>
            ) : (
              <View style={styles.emptyPreview}>
                <FileText
                  size={60}
                  color={COLORS.gold}
                  strokeWidth={1}
                />

                <Text style={styles.emptyTitle}>
                  External preview
                </Text>

                <Text style={styles.description}>
                  Export this file to open it with a
                  compatible application on your device.
                </Text>
              </View>
            )}
          </View>

          {/* File Details */}

          <Text style={styles.sectionTitle}>
            File details
          </Text>

          <View style={styles.detailsCard}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>
                File name
              </Text>

              <Text style={styles.detailValue}>
                {file.name}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>
                File size
              </Text>

              <Text style={styles.detailValue}>
                {formatSize(file.size)}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>
                File type
              </Text>

              <Text style={styles.detailValue}>
                {file.type}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>
                Folder
              </Text>

              <Text style={styles.detailValue}>
                {file.folder}
              </Text>
            </View>
          </View>

          {/* Export Button */}

          <Pressable
            style={[
              styles.exportButton,
              !file.uri && styles.disabledButton,
            ]}
            onPress={handleExport}
            disabled={!file.uri}
            accessibilityRole="button"
          >
            <Download
              size={20}
              color={COLORS.buttonText}
            />

            <Text style={styles.exportText}>
              Save / Share File
            </Text>
          </Pressable>

          {/* Demo Security Notice */}

          <View style={styles.securityNotice}>
            <ShieldCheck
              size={22}
              color={COLORS.gold}
            />

            <Text style={styles.securityText}>
              This is a local demo preview. Files are
              not encrypted. Use test files only.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  headerContent: {
    flex: 1,
  },

  overline: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 9,
    letterSpacing: 1.8,
    color: COLORS.gold,
  },

  headerTitle: {
    fontFamily: "PlayfairDisplay_500Medium",
    fontSize: 25,
    color: COLORS.primary,
    marginTop: 5,
  },

  closeButton: {
    width: 42,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
  },

  container: {
    padding: 20,
    paddingBottom: 30,
  },

  fileInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    marginBottom: 20,
  },

  fileIcon: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: "#f1ede3",
    alignItems: "center",
    justifyContent: "center",
  },

  fileDetails: {
    flex: 1,
  },

  fileName: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 16,
    color: COLORS.primary,
  },

  fileMeta: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 4,
  },

  previewBox: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    backgroundColor: "#f3efe5",
    padding: 16,
    minHeight: 280,
  },

  image: {
    width: "100%",
    height: 300,
    marginTop: 15,
    borderRadius: 8,
  },

  textContent: {
    fontSize: 13,
    lineHeight: 23,
    color: COLORS.primary,
    marginTop: 20,
  },

  loader: {
    marginTop: 100,
  },

  emptyPreview: {
    alignItems: "center",
    paddingVertical: 45,
  },

  emptyTitle: {
    fontFamily: "PlayfairDisplay_500Medium",
    fontSize: 22,
    color: COLORS.primary,
    marginTop: 20,
  },

  description: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    lineHeight: 20,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 10,
  },

  errorText: {
    fontFamily: "DMSans_500Medium",
    color: "#a35b4f",
    fontSize: 13,
    textAlign: "center",
    marginTop: 30,
  },

  sectionTitle: {
    fontFamily: "PlayfairDisplay_400Regular",
    fontSize: 23,
    color: COLORS.primary,
    marginTop: 24,
    marginBottom: 12,
  },

  detailsCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 14,
  },

  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 15,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  detailLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: COLORS.muted,
  },

  detailValue: {
    flex: 1,
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: COLORS.primary,
    textAlign: "right",
  },

  exportButton: {
    flexDirection: "row",
    backgroundColor: COLORS.button,
    borderRadius: 10,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 22,
  },

  exportText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: COLORS.buttonText,
  },

  disabledButton: {
    opacity: 0.5,
  },

  securityNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#f1ede3",
    padding: 14,
    borderRadius: 9,
    marginTop: 18,
  },

  securityText: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    lineHeight: 18,
    color: COLORS.muted,
  },
});
