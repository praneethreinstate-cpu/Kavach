import { useState } from "react";

import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Modal,
  Alert,
  Platform,
  KeyboardAvoidingView,
} from "react-native";

import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import {
  ArrowLeft,
  Plus,
  Search,
  FileText,
  EllipsisVertical,
  Info,
  Share2,
  FileOutput,
  Download,
  Trash2,
  X,
  FolderOpen,
  ShieldCheck,
  Upload,
} from "lucide-react-native";

import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";

import { COLORS } from "../constants/colors";

import {
  useVault,
  type VaultDocument,
  type DocumentCategory,
} from "../context/VaultContext";

const CATEGORIES: DocumentCategory[] = [
  "Identity",
  "Education",
  "Financial",
  "Medical",
  "Others",
];

const FILTERS = ["All", ...CATEGORIES] as const;

type FilterType = (typeof FILTERS)[number];

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatDate = (timestamp: number) => {
  return new Date(timestamp).toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );
};

const safeFileName = (name: string) => {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
};

const getExtension = (mimeType: string) => {
  switch (mimeType) {
    case "application/pdf":
      return ".pdf";

    case "image/jpeg":
      return ".jpg";

    case "image/png":
      return ".png";

    default:
      return "";
  }
};

export default function FilesScreen() {
  const {
    documents,
    addDocument,
    removeDocument,
  } = useVault();

  const [search, setSearch] = useState("");

  const [filter, setFilter] =
    useState<FilterType>("All");

  const [selected, setSelected] =
    useState<VaultDocument | null>(null);

  const [activeModal, setActiveModal] =
    useState<"menu" | "details" | "add" | null>(
      null
    );

  const [documentName, setDocumentName] =
    useState("");

  const [category, setCategory] =
    useState<DocumentCategory>("Others");

  const [pickedFile, setPickedFile] =
    useState<DocumentPicker.DocumentPickerAsset | null>(
      null
    );

  const [saving, setSaving] = useState(false);

  // Search and category filters

  const filteredDocuments = documents.filter(
    (document) => {
      const matchesSearch = document.name
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      const matchesCategory =
        filter === "All" ||
        (document.category ?? "Others") === filter;

      return matchesSearch && matchesCategory;
    }
  );

  // Close modal

  const closeModal = () => {
    if (!saving) {
      setActiveModal(null);
    }
  };

  // Open add document

  const openAddDocument = () => {
    setDocumentName("");
    setCategory("Others");
    setPickedFile(null);
    setActiveModal("add");
  };

  // Select document

  const pickDocument = async () => {
    try {
      const result =
        await DocumentPicker.getDocumentAsync({
          type: [
            "application/pdf",
            "image/jpeg",
            "image/png",
          ],
          multiple: false,
          copyToCacheDirectory: true,
        });

      if (result.canceled) return;

      const file = result.assets[0];

      if (!file) return;

      setPickedFile(file);

      if (!documentName.trim()) {
        setDocumentName(
          file.name.replace(/\.[^.]+$/, "")
        );
      }
    } catch {
      Alert.alert(
        "Error",
        "Unable to select document."
      );
    }
  };

  // Save document

  const saveDocument = async () => {
    if (saving) return;

    if (!documentName.trim()) {
      Alert.alert(
        "Required",
        "Please enter a document name."
      );
      return;
    }

    if (!pickedFile) {
      Alert.alert(
        "Required",
        "Please select a document."
      );
      return;
    }

    if (!FileSystem.documentDirectory) {
      Alert.alert(
        "Error",
        "Document storage is unavailable."
      );
      return;
    }

    setSaving(true);

    let destination: string | null = null;

    try {
      const id =
        Date.now().toString() +
        "-" +
        Math.random().toString(36).slice(2, 10);

      const folder =
        FileSystem.documentDirectory +
        "kavach-documents/";

      await FileSystem.makeDirectoryAsync(folder, {
        intermediates: true,
      });

      destination =
        folder +
        id +
        "-" +
        safeFileName(pickedFile.name);

      await FileSystem.copyAsync({
        from: pickedFile.uri,
        to: destination,
      });

      const fileInfo =
        await FileSystem.getInfoAsync(destination);

      const document: VaultDocument = {
        id,
        name: documentName.trim(),
        category,
        size:
          pickedFile.size ??
          (fileInfo.exists ? fileInfo.size : 0),
        mimeType:
          pickedFile.mimeType ??
          "application/octet-stream",
        uri: destination,
        addedAt: Date.now(),
      };

      addDocument(document);

      setActiveModal(null);
      setDocumentName("");
      setPickedFile(null);

      setSearch("");
      setFilter("All");

      Alert.alert(
        "Success",
        "Document added successfully."
      );
    } catch {
      if (destination) {
        await FileSystem.deleteAsync(destination, {
          idempotent: true,
        }).catch(() => {});
      }

      Alert.alert(
        "Error",
        "Unable to save document."
      );
    } finally {
      setSaving(false);
    }
  };

  // Open three-dot menu

  const openMenu = (document: VaultDocument) => {
    setSelected(document);
    setActiveModal("menu");
  };

  // View details

  const viewDetails = () => {
    setActiveModal("details");
  };

  // Share file helper

  const shareFile = async (
    uri: string,
    mimeType: string
  ) => {
    const available =
      await Sharing.isAvailableAsync();

    if (!available) {
      Alert.alert(
        "Unavailable",
        "File sharing is not supported on this device."
      );

      return;
    }

    await Sharing.shareAsync(uri, {
      mimeType,
      dialogTitle: "Share Document",
    });
  };

  // Share document

  const shareDocument = () => {
    if (!selected) return;

    const document = selected;

    setActiveModal(null);

    Alert.alert(
      "Share Document",
      "This will share a copy outside Kavach.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Share",
          onPress: async () => {
            try {
              await shareFile(
                document.uri,
                document.mimeType
              );
            } catch {
              Alert.alert(
                "Error",
                "Unable to share document."
              );
            }
          },
        },
      ]
    );
  };

  // Export details

  const exportDetails = () => {
    if (!selected) return;

    const document = selected;

    setActiveModal(null);

    Alert.alert(
      "Export Details",
      "Export document information as a text file?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Export",
          onPress: async () => {
            if (!FileSystem.cacheDirectory) {
              Alert.alert(
                "Error",
                "Temporary storage is unavailable."
              );
              return;
            }

            const path =
              FileSystem.cacheDirectory +
              safeFileName(document.name) +
              "-" +
              Date.now() +
              "-details.txt";

            try {
              const content = [
                "KAVACH - DOCUMENT DETAILS",
                "",
                `Document Name: ${document.name}`,
                `Category: ${
                  document.category ?? "Others"
                }`,
                `File Type: ${document.mimeType}`,
                `File Size: ${formatSize(document.size)}`,
                `Added On: ${formatDate(document.addedAt)}`,
              ].join("\n");

              await FileSystem.writeAsStringAsync(
                path,
                content
              );

              await shareFile(path, "text/plain");
            } catch {
              Alert.alert(
                "Error",
                "Unable to export document details."
              );
            } finally {
              await FileSystem.deleteAsync(path, {
                idempotent: true,
              }).catch(() => {});
            }
          },
        },
      ]
    );
  };

  // Download document

  const downloadDocument = () => {
    if (!selected) return;

    const document = selected;

    setActiveModal(null);

    Alert.alert(
      "Download Document",
      "Save a copy outside the Kavach vault?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Download",
          onPress: async () => {
            try {
              if (Platform.OS === "android") {
                const permission =
                  await FileSystem
                    .StorageAccessFramework
                    .requestDirectoryPermissionsAsync();

                if (!permission.granted) return;

                const extension = getExtension(
                  document.mimeType
                );

                const name = safeFileName(
                  document.name
                );

                const fileName =
                  name.toLowerCase().endsWith(extension)
                    ? name
                    : name + extension;

                const data =
                  await FileSystem.readAsStringAsync(
                    document.uri,
                    {
                      encoding:
                        FileSystem.EncodingType.Base64,
                    }
                  );

                const destination =
                  await FileSystem
                    .StorageAccessFramework
                    .createFileAsync(
                      permission.directoryUri,
                      fileName,
                      document.mimeType
                    );

                await FileSystem
                  .StorageAccessFramework
                  .writeAsStringAsync(
                    destination,
                    data,
                    {
                      encoding:
                        FileSystem.EncodingType.Base64,
                    }
                  );

                Alert.alert(
                  "Success",
                  "Document downloaded successfully."
                );
              } else {
                await shareFile(
                  document.uri,
                  document.mimeType
                );
              }
            } catch {
              Alert.alert(
                "Error",
                "Unable to download document."
              );
            }
          },
        },
      ]
    );
  };

  // Delete document

  const deleteDocument = () => {
    if (!selected) return;

    const document = selected;

    setActiveModal(null);

    Alert.alert(
      "Delete Document",
      `Are you sure you want to delete "${document.name}"?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",

          onPress: async () => {
            try {
              const vaultFolder =
                FileSystem.documentDirectory
                  ? FileSystem.documentDirectory +
                    "kavach-documents/"
                  : null;

              if (
                vaultFolder &&
                document.uri.startsWith(vaultFolder)
              ) {
                await FileSystem.deleteAsync(
                  document.uri,
                  {
                    idempotent: true,
                  }
                );
              }

              removeDocument(document.id);

              setSelected(null);
            } catch {
              Alert.alert(
                "Error",
                "Unable to delete document."
              );
            }
          },
        },
      ]
    );
  };

  // Three-dot options

  const menuItems = [
    {
      label: "View Details",
      Icon: Info,
      action: viewDetails,
      danger: false,
    },
    {
      label: "Share",
      Icon: Share2,
      action: shareDocument,
      danger: false,
    },
    {
      label: "Export Details",
      Icon: FileOutput,
      action: exportDetails,
      danger: false,
    },
    {
      label: "Download",
      Icon: Download,
      action: downloadDocument,
      danger: false,
    },
    {
      label: "Delete",
      Icon: Trash2,
      action: deleteDocument,
      danger: true,
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      {/* Header */}

      <View style={styles.header}>
        <Pressable
          style={styles.iconButton}
          onPress={() => router.back()}
          accessibilityLabel="Go back"
        >
          <ArrowLeft
            size={24}
            color={COLORS.primary}
          />
        </Pressable>

        <Text style={styles.brand}>
          KAVACH
        </Text>

        <ShieldCheck
          size={26}
          color={COLORS.gold}
        />
      </View>

      {/* Main content */}

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        {/* Page title */}

        <View style={styles.titleRow}>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>
              Documents Vault
            </Text>

            <Text style={styles.subtitle}>
              Manage your important documents.
            </Text>
          </View>

          <Pressable
            style={styles.addButton}
            onPress={openAddDocument}
            accessibilityLabel="Add document"
          >
            <Plus
              size={25}
              color={COLORS.buttonText}
            />
          </Pressable>
        </View>

        {/* Search bar */}

        <View style={styles.searchBox}>
          <Search
            size={20}
            color={COLORS.gold}
          />

          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search documents..."
            placeholderTextColor={COLORS.muted}
          />

          {search.length > 0 && (
            <Pressable
              onPress={() => setSearch("")}
            >
              <X
                size={18}
                color={COLORS.muted}
              />
            </Pressable>
          )}
        </View>

        {/* Category filters */}

        <View style={styles.filters}>
          {FILTERS.map((item) => (
            <Pressable
              key={item}
              onPress={() => setFilter(item)}
              style={[
                styles.filterButton,
                filter === item &&
                  styles.activeFilter,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === item &&
                    styles.activeFilterText,
                ]}
              >
                {item}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Document count */}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            YOUR DOCUMENTS
          </Text>

          <Text style={styles.count}>
            {filteredDocuments.length}{" "}
            {filteredDocuments.length === 1
              ? "document"
              : "documents"}
          </Text>
        </View>

        {/* Empty state */}

        {filteredDocuments.length === 0 ? (
          <View style={styles.emptyState}>
            <FolderOpen
              size={52}
              color={COLORS.gold}
            />

            <Text style={styles.emptyTitle}>
              {documents.length === 0
                ? "No documents yet"
                : "No documents found"}
            </Text>

            <Text style={styles.emptyText}>
              {documents.length === 0
                ? "Add your important documents to your vault."
                : "Try another search or category."}
            </Text>

            {documents.length === 0 && (
              <Pressable
                style={styles.primaryButton}
                onPress={openAddDocument}
              >
                <Plus
                  size={18}
                  color={COLORS.buttonText}
                />

                <Text style={styles.buttonText}>
                  Add Document
                </Text>
              </Pressable>
            )}
          </View>
        ) : (
          filteredDocuments.map((document) => (
            <View
              key={document.id}
              style={styles.documentCard}
            >
              <View style={styles.documentIcon}>
                <FileText
                  size={26}
                  color={COLORS.gold}
                />
              </View>

              <View style={styles.documentInfo}>
                <Text
                  style={styles.documentName}
                  numberOfLines={2}
                >
                  {document.name}
                </Text>

                <Text style={styles.documentMeta}>
                  {document.category ?? "Others"}
                  {" · "}
                  {document.mimeType
                    .split("/")
                    .pop()
                    ?.toUpperCase()}
                </Text>

                <Text style={styles.documentDate}>
                  {formatSize(document.size)}
                  {" · "}
                  {formatDate(document.addedAt)}
                </Text>
              </View>

              <Pressable
                style={styles.menuButton}
                onPress={() => openMenu(document)}
                accessibilityLabel={
                  `Options for ${document.name}`
                }
              >
                <EllipsisVertical
                  size={23}
                  color={COLORS.primary}
                />
              </Pressable>
            </View>
          ))
        )}
      </ScrollView>

      {/* Document modals */}

      <Modal
        visible={activeModal !== null}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <KeyboardAvoidingView
          style={styles.overlay}
          behavior={
            Platform.OS === "ios"
              ? "padding"
              : undefined
          }
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={closeModal}
          />

          {/* Three-dot menu */}

          {activeModal === "menu" && (
            <View style={styles.menuContainer}>
              <ScrollView
                showsVerticalScrollIndicator={false}
              >
                <Text
                  style={styles.menuHeading}
                  numberOfLines={2}
                >
                  {selected?.name}
                </Text>

                {menuItems.map((item) => (
                  <Pressable
                    key={item.label}
                    onPress={item.action}
                    style={[
                      styles.menuItem,
                      item.danger &&
                        styles.deleteMenuItem,
                    ]}
                  >
                    <item.Icon
                      size={21}
                      color={
                        item.danger
                          ? "#b4534b"
                          : COLORS.gold
                      }
                    />

                    <Text
                      style={[
                        styles.menuText,
                        item.danger &&
                          styles.dangerText,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          )}

          {/* View details */}

          {activeModal === "details" && selected && (
            <View style={styles.modalCard}>
              <ScrollView
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>
                    Document Details
                  </Text>

                  <Pressable onPress={closeModal}>
                    <X
                      size={23}
                      color={COLORS.primary}
                    />
                  </Pressable>
                </View>

                {[
                  ["Document Name", selected.name],
                  [
                    "Category",
                    selected.category ?? "Others",
                  ],
                  ["File Type", selected.mimeType],
                  [
                    "File Size",
                    formatSize(selected.size),
                  ],
                  [
                    "Added On",
                    formatDate(selected.addedAt),
                  ],
                ].map(([label, value]) => (
                  <View
                    key={label}
                    style={styles.detailRow}
                  >
                    <Text style={styles.detailLabel}>
                      {label}
                    </Text>

                    <Text style={styles.detailValue}>
                      {value}
                    </Text>
                  </View>
                ))}

                <Pressable
                  style={styles.primaryButton}
                  onPress={closeModal}
                >
                  <Text style={styles.buttonText}>
                    Close
                  </Text>
                </Pressable>
              </ScrollView>
            </View>
          )}

          {/* Add document */}

          {activeModal === "add" && (
            <View style={styles.modalCard}>
              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>
                    Add Document
                  </Text>

                  <Pressable
                    onPress={closeModal}
                    disabled={saving}
                  >
                    <X
                      size={23}
                      color={COLORS.primary}
                    />
                  </Pressable>
                </View>

                <Text style={styles.label}>
                  Document Name
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="Enter document name"
                  placeholderTextColor={COLORS.muted}
                  value={documentName}
                  onChangeText={setDocumentName}
                  editable={!saving}
                  maxLength={100}
                />

                <Text style={styles.label}>
                  Category
                </Text>

                <View style={styles.filters}>
                  {CATEGORIES.map((item) => (
                    <Pressable
                      key={item}
                      disabled={saving}
                      onPress={() => setCategory(item)}
                      style={[
                        styles.filterButton,
                        category === item &&
                          styles.activeFilter,
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterText,
                          category === item &&
                            styles.activeFilterText,
                        ]}
                      >
                        {item}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={styles.label}>
                  Select Document
                </Text>

                <Pressable
                  style={styles.uploadBox}
                  disabled={saving}
                  onPress={pickDocument}
                >
                  {pickedFile ? (
                    <FileText
                      size={30}
                      color={COLORS.gold}
                    />
                  ) : (
                    <Upload
                      size={30}
                      color={COLORS.gold}
                    />
                  )}

                  <Text style={styles.uploadTitle}>
                    {pickedFile
                      ? pickedFile.name
                      : "Choose a file"}
                  </Text>

                  <Text style={styles.emptyText}>
                    {pickedFile
                      ? "Tap to change file"
                      : "PDF, JPG or PNG"}
                  </Text>

                  {pickedFile?.size !== undefined && (
                    <Text style={styles.emptyText}>
                      {formatSize(pickedFile.size)}
                    </Text>
                  )}
                </Pressable>

                <Pressable
                  style={[
                    styles.primaryButton,
                    saving && { opacity: 0.6 },
                  ]}
                  disabled={saving}
                  onPress={saveDocument}
                >
                  <Text style={styles.buttonText}>
                    {saving
                      ? "Saving..."
                      : "Save Document"}
                  </Text>
                </Pressable>
              </ScrollView>
            </View>
          )}
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

// Styles

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  iconButton: {
    padding: 5,
    minHeight: 44,
    justifyContent: "center",
  },

  brand: {
    color: COLORS.gold,
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 5,
  },

  content: {
    width: "100%",
    maxWidth: 800,
    alignSelf: "center",
    padding: 20,
    paddingBottom: 40,
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
  },

  titleContainer: {
    flex: 1,
    minWidth: 0,
  },

  title: {
    fontSize: 27,
    fontWeight: "700",
    color: COLORS.primary,
  },

  subtitle: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 7,
    lineHeight: 20,
  },

  addButton: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: COLORS.button,
    alignItems: "center",
    justifyContent: "center",
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 50,
    gap: 10,
  },

  searchInput: {
    flex: 1,
    minWidth: 0,
    fontSize: 14,
    color: COLORS.text,
    paddingVertical: 12,
  },

  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginVertical: 16,
  },

  filterButton: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#ffffff",
  },

  activeFilter: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },

  filterText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "500",
  },

  activeFilterText: {
    color: COLORS.buttonText,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
    marginBottom: 14,
    gap: 8,
  },

  sectionTitle: {
    color: COLORS.muted,
    fontSize: 11,
    letterSpacing: 1.3,
    fontWeight: "600",
  },

  count: {
    fontSize: 12,
    color: COLORS.muted,
  },

  documentCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    gap: 12,
  },

  documentIcon: {
    width: 48,
    height: 48,
    borderRadius: 11,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },

  documentInfo: {
    flex: 1,
    minWidth: 0,
  },

  documentName: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: "600",
  },

  documentMeta: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 5,
  },

  documentDate: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
  },

  menuButton: {
    minWidth: 36,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyState: {
    alignItems: "center",
    paddingVertical: 50,
    paddingHorizontal: 20,
    gap: 12,
  },

  emptyTitle: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
  },

  emptyText: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
  },

  primaryButton: {
    flexDirection: "row",
    backgroundColor: COLORS.button,
    borderRadius: 11,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
    marginTop: 16,
  },

  buttonText: {
    color: COLORS.buttonText,
    fontSize: 14,
    fontWeight: "600",
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(24,48,37,0.38)",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },

  menuContainer: {
    backgroundColor: COLORS.background,
    borderRadius: 16,
    padding: 16,
    width: "100%",
    maxWidth: 330,
    maxHeight: "90%",
  },

  menuHeading: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.primary,
    paddingBottom: 15,
    marginBottom: 5,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 15,
    paddingHorizontal: 8,
  },

  menuText: {
    flex: 1,
    fontSize: 15,
    color: COLORS.primary,
  },

  deleteMenuItem: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 5,
  },

  dangerText: {
    color: "#b4534b",
  },

  modalCard: {
    width: "100%",
    maxWidth: 450,
    maxHeight: "90%",
    backgroundColor: COLORS.background,
    borderRadius: 18,
    padding: 22,
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 22,
  },

  modalTitle: {
    flex: 1,
    fontSize: 22,
    fontWeight: "700",
    color: COLORS.primary,
  },

  label: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: "600",
    marginTop: 10,
    marginBottom: 10,
  },

  input: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 13,
    color: COLORS.text,
    fontSize: 14,
  },

  uploadBox: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.gold,
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#ffffff",
  },

  uploadTitle: {
    color: COLORS.primary,
    fontWeight: "600",
    fontSize: 14,
    textAlign: "center",
  },

  detailRow: {
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 6,
  },

  detailLabel: {
    fontSize: 12,
    color: COLORS.muted,
  },

  detailValue: {
    fontSize: 15,
    color: COLORS.primary,
    fontWeight: "500",
  },
});