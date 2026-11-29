import { useMemo, useState } from "react";
import { router } from "expo-router";

import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Modal,
  Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import {
  Menu,
  Bell,
  LockKeyhole,
  LayoutDashboard,
  File,
  FileText,
  FileImage,
  Folder,
  FolderPlus,
  HardDrive,
  KeyRound,
  Settings,
  LogOut,
  ShieldCheck,
  UploadCloud,
  Plus,
  Search,
  Eye,
  Trash2,
  ArrowDownToLine,
  X,
} from "lucide-react-native";

import * as DocumentPicker from "expo-document-picker";
import * as Crypto from "expo-crypto";
import * as Sharing from "expo-sharing";

import { COLORS } from "../constants/colors";
import FilePreview from "../components/FilePreview";

// File type

type VaultFile = {
  id: string;
  name: string;
  size: number;
  type: string;
  folder: string;
  date: string;
  uri?: string;
};

type ActiveView =
  | "Overview"
  | "My Files"
  | "Folders"
  | "Recent";

// Original Kavach sample files

const sampleFiles: VaultFile[] = [
  {
    id: "sample-1",
    name: "Personal Notes.pdf",
    size: 245760,
    type: "application/pdf",
    folder: "Documents",
    date: "Demo file",
  },
  {
    id: "sample-2",
    name: "Travel Memories.jpg",
    size: 1572864,
    type: "image/jpeg",
    folder: "Photos",
    date: "Demo file",
  },
  {
    id: "sample-3",
    name: "Important Records.pdf",
    size: 524288,
    type: "application/pdf",
    folder: "Documents",
    date: "Demo file",
  },
];

const initialFolders = [
  "Documents",
  "Photos",
  "Personal",
];

function formatSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function Dashboard() {
  const [files, setFiles] =
    useState<VaultFile[]>(sampleFiles);

  const [folders, setFolders] =
    useState<string[]>(initialFolders);

  const [activeView, setActiveView] =
    useState<ActiveView>("Overview");

  const [selectedFolder, setSelectedFolder] =
    useState("Documents");

  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");

  const [menuOpen, setMenuOpen] = useState(false);

  const [folderModal, setFolderModal] =
    useState(false);

  const [folderName, setFolderName] = useState("");

  const [previewFile, setPreviewFile] =
    useState<VaultFile | null>(null);

  // Calculate total file size

  const totalSize = files.reduce(
    (sum, file) => sum + file.size,
    0
  );

  // Filter files

  const filteredFiles = useMemo(() => {
    return files.filter((file) => {
      const matchesSearch = file.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFolder =
        activeView !== "Folders" ||
        file.folder === selectedFolder;

      return matchesSearch && matchesFolder;
    });
  }, [files, search, activeView, selectedFolder]);

  // Upload files to demo session

  const handleUpload = async () => {
    try {
      const result =
        await DocumentPicker.getDocumentAsync({
          multiple: true,
          copyToCacheDirectory: true,
        });

      if (result.canceled) return;

      const uploaded: VaultFile[] =
        result.assets.map((asset) => ({
          id: Crypto.randomUUID(),
          name: asset.name,
          size: asset.size ?? 0,
          type:
            asset.mimeType ??
            "application/octet-stream",
          folder: selectedFolder,
          date: new Date().toLocaleDateString(),
          uri: asset.uri,
        }));

      setFiles((previous) => [
        ...uploaded,
        ...previous,
      ]);

      setNotice(
        `${uploaded.length} file(s) added to this demo session. Files are not encrypted.`
      );
    } catch {
      Alert.alert(
        "Upload failed",
        "Unable to select files."
      );
    }
  };

  // Create folder

  const handleCreateFolder = () => {
    const cleanName = folderName.trim();

    if (!cleanName) {
      Alert.alert("Enter a folder name");
      return;
    }

    const exists = folders.some(
      (folder) =>
        folder.toLowerCase() ===
        cleanName.toLowerCase()
    );

    if (exists) {
      Alert.alert(
        "Folder already exists",
        "Please choose another name."
      );
      return;
    }

    setFolders((previous) => [
      ...previous,
      cleanName,
    ]);

    setSelectedFolder(cleanName);
    setActiveView("Folders");
    setFolderName("");
    setFolderModal(false);
    setMenuOpen(false);

    setNotice(`Folder "${cleanName}" created.`);
  };

  // Open folder

  const openFolder = (name: string) => {
    setSelectedFolder(name);
    setActiveView("Folders");
    setSearch("");
    setMenuOpen(false);
  };

  // Remove file from list

  const handleDelete = (id: string) => {
    Alert.alert(
      "Remove file",
      "Remove this file from the demo session?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => {
            setFiles((previous) =>
              previous.filter(
                (file) => file.id !== id
              )
            );

            setNotice(
              "File removed from this demo session."
            );
          },
        },
      ]
    );
  };

  // Open file preview
  const handlePreview = (file: VaultFile) => {
    setPreviewFile(file);
  };

  // Export file

  const handleDownload = async (
    file: VaultFile
  ) => {
    if (!file.uri) {
      Alert.alert(
        "Demo file",
        "Sample files cannot be downloaded."
      );
      return;
    }

    try {
      const available =
        await Sharing.isAvailableAsync();

      if (!available) {
        Alert.alert(
          "Sharing unavailable",
          "This device does not support file sharing."
        );
        return;
      }

      await Sharing.shareAsync(file.uri, {
        mimeType: file.type,
        dialogTitle: "Save or share file",
      });
    } catch {
      Alert.alert(
        "Error",
        "Unable to export this file."
      );
    }
  };

  const navigation = [
    {
      label: "Overview",
      icon: LayoutDashboard,
    },
    {
      label: "My Files",
      icon: File,
    },
    {
      label: "Folders",
      icon: Folder,
    },
    {
      label: "Password Vault",
      icon: KeyRound,
    },
    {
      label: "Recent",
      icon: HardDrive,
    },
  ] as const;

  const handleNavigation = (label: string) => {
  setMenuOpen(false);
  setSearch("");

  if (label === "Password Vault") {
    router.push("/password-vault");
    return;
  }

  setActiveView(label as ActiveView);
};

  const stats = [
    {
      title: "Total Files",
      value: String(files.length),
      icon: File,
    },
    {
      title: "Folders",
      value: String(folders.length),
      icon: Folder,
    },
    {
      title: "Session size",
      value: formatSize(totalSize),
      icon: HardDrive,
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      {/* Top navigation */}

      <View style={styles.topbar}>
        <View style={styles.topbarLeft}>
          <Pressable
            onPress={() => setMenuOpen(true)}
            hitSlop={10}
            accessibilityLabel="Open menu"
            accessibilityRole="button"
          >
            <Menu
              size={24}
              color={COLORS.primary}
            />
          </Pressable>

          <Text style={styles.breadcrumb}>
            YOUR VAULT
          </Text>

          <Text style={styles.currentPage}>
            / {activeView}
          </Text>
        </View>

        <View style={styles.topbarRight}>
          <Pressable
            onPress={() =>
              setNotice(
                "No notifications in this demo."
              )
            }
            accessibilityLabel="Notifications"
            accessibilityRole="button"
          >
            <Bell
              size={20}
              color={COLORS.primary}
            />
          </Pressable>

          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              K
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Page heading */}

        <Text style={styles.eyebrow}>
          YOUR PRIVATE CORNER
        </Text>

        <Text style={styles.heading}>
          {activeView === "Overview"
            ? "Welcome to your vault."
            : activeView === "Folders"
            ? selectedFolder
            : activeView}
        </Text>

        <Text style={styles.subtitle}>
          A little space for everything that matters.
        </Text>

        {/* Upload button */}

        <Pressable
          style={styles.uploadButton}
          onPress={handleUpload}
          accessibilityRole="button"
        >
          <UploadCloud
            size={19}
            color={COLORS.buttonText}
          />

          <Text style={styles.uploadText}>
            Upload Files
          </Text>
        </Pressable>

        {notice !== "" && (
          <View style={styles.notice}>
            <Text style={styles.noticeText}>
              {notice}
            </Text>

            <Pressable
              onPress={() => setNotice("")}
              accessibilityLabel="Dismiss notice"
              accessibilityRole="button"
            >
              <X
                size={18}
                color={COLORS.primary}
              />
            </Pressable>
          </View>
        )}

        {activeView === "Overview" && (
          <>
            {/* Welcome banner */}

            <View style={styles.hero}>
              <View style={styles.heroOverline}>
                <LockKeyhole
                  size={15}
                  color="#d8c394"
                />

                <Text style={styles.heroLabel}>
                  YOUR SPACE, YOUR RULES
                </Text>
              </View>

              <Text style={styles.heroTitle}>
                Keep what matters.
              </Text>

              <Text style={styles.heroGold}>
                Leave the noise behind.
              </Text>

              <Text style={styles.heroDescription}>
                Organize your important files in one
                beautiful, private workspace.
              </Text>

              <Pressable
                style={styles.heroButton}
                onPress={handleUpload}
                accessibilityRole="button"
              >
                <Text style={styles.heroButtonText}>
                  Add your first file
                </Text>

                <Plus
                  size={16}
                  color={COLORS.primary}
                />
              </Pressable>

              <View
                style={styles.heroDecoration}
                pointerEvents="none"
              >
                <View style={styles.heroRing}>
                  <LockKeyhole
                    size={30}
                    color={COLORS.gold}
                    strokeWidth={1}
                  />
                </View>
              </View>
            </View>

            {/* Statistics */}

            <View style={styles.statsRow}>
              {stats.map(
                ({ title, value, icon: Icon }) => (
                  <View
                    key={title}
                    style={styles.statCard}
                  >
                    <Icon
                      size={18}
                      color={COLORS.gold}
                    />

                    <Text style={styles.statLabel}>
                      {title}
                    </Text>

                    <Text style={styles.statValue}>
                      {value}
                    </Text>
                  </View>
                )
              )}
            </View>
          </>
        )}

        {/* Folder cards */}

        {(activeView === "Overview" ||
          activeView === "My Files") && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.eyebrow}>
                  STAY ORGANIZED
                </Text>

                <Text style={styles.sectionTitle}>
                  Your folders
                </Text>
              </View>

              <Pressable
                style={styles.textAction}
                onPress={() => setFolderModal(true)}
                accessibilityRole="button"
              >
                <FolderPlus
                  size={17}
                  color={COLORS.gold}
                />

                <Text style={styles.actionText}>
                  New folder
                </Text>
              </Pressable>
            </View>

            <View style={styles.folderGrid}>
              {folders.map((folder) => (
                <Pressable
                  key={folder}
                  style={styles.folderCard}
                  onPress={() => openFolder(folder)}
                  accessibilityRole="button"
                >
                  <View style={styles.folderIcon}>
                    <Folder
                      size={24}
                      color={COLORS.gold}
                      strokeWidth={1.5}
                    />
                  </View>

                  <Text
                    style={styles.folderTitle}
                    numberOfLines={1}
                  >
                    {folder}
                  </Text>

                  <Text style={styles.folderCount}>
                    {
                      files.filter(
                        (file) =>
                          file.folder === folder
                      ).length
                    }{" "}
                    files
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* File list */}

        <View style={styles.section}>
          <Text style={styles.eyebrow}>
            YOUR COLLECTION
          </Text>

          <Text style={styles.sectionTitle}>
            {activeView === "Folders"
              ? `Files in ${selectedFolder}`
              : activeView === "My Files"
              ? "All files"
              : "Recent files"}
          </Text>

          {/* Search */}

          <View style={styles.searchContainer}>
            <Search
              size={18}
              color={COLORS.muted}
            />

            <TextInput
              style={styles.searchInput}
              placeholder="Search files..."
              placeholderTextColor={COLORS.muted}
              value={search}
              onChangeText={setSearch}
              accessibilityLabel="Search files"
            />
          </View>

          {filteredFiles.map((file) => {
            const Icon = file.type.startsWith(
              "image/"
            )
              ? FileImage
              : file.type.includes("pdf") ||
                file.type.startsWith("text/")
              ? FileText
              : File;

            return (
              <View
                key={file.id}
                style={styles.fileCard}
              >
                <View style={styles.fileTop}>
                  <View style={styles.fileIcon}>
                    <Icon
                      size={23}
                      color={COLORS.gold}
                    />
                  </View>

                  <View style={styles.fileInfo}>
                    <Text
                      style={styles.fileName}
                      numberOfLines={1}
                    >
                      {file.name}
                    </Text>

                    <Text style={styles.fileDetails}>
                      {file.folder} ·{" "}
                      {formatSize(file.size)}
                    </Text>

                    <Text style={styles.fileDate}>
                      {file.date}
                    </Text>
                  </View>
                </View>

                <View style={styles.fileActions}>
                  <Pressable
                    style={styles.fileAction}
                    onPress={() =>
                      handlePreview(file)
                    }
                    accessibilityLabel={
                      `Preview ${file.name}`
                    }
                  >
                    <Eye
                      size={18}
                      color={COLORS.primary}
                    />
                  </Pressable>

                  <Pressable
                    style={styles.fileAction}
                    onPress={() =>
                      handleDownload(file)
                    }
                    accessibilityLabel={
                      `Export ${file.name}`
                    }
                  >
                    <ArrowDownToLine
                      size={18}
                      color={COLORS.primary}
                    />
                  </Pressable>

                  <Pressable
                    style={styles.fileAction}
                    onPress={() =>
                      handleDelete(file.id)
                    }
                    accessibilityLabel={
                      `Remove ${file.name}`
                    }
                  >
                    <Trash2
                      size={18}
                      color="#a35b4f"
                    />
                  </Pressable>
                </View>
              </View>
            );
          })}

          {filteredFiles.length === 0 && (
            <View style={styles.empty}>
              <Folder
                size={32}
                color={COLORS.gold}
              />

              <Text style={styles.emptyTitle}>
                No files found
              </Text>

              <Text style={styles.subtitle}>
                Upload a file or try a different search.
              </Text>
            </View>
          )}
        </View>

        {/* Footer */}

        <View style={styles.footer}>
          <ShieldCheck
            size={18}
            color={COLORS.gold}
          />

          <Text style={styles.footerText}>
            Frontend demo — your files are not
            encrypted or permanently stored.
          </Text>
        </View>
      </ScrollView>

      {/* Mobile drawer menu */}

      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
      >
        <View style={styles.drawerOverlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setMenuOpen(false)}
            accessibilityLabel="Close menu"
          />

          <SafeAreaView style={styles.drawer}>
            <ScrollView
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.drawerHeader}>
                <LockKeyhole
                  size={23}
                  color={COLORS.gold}
                />

                <Text style={styles.drawerBrand}>
                  kavach
                  <Text style={styles.gold}>.</Text>
                </Text>

                <Pressable
                  onPress={() => setMenuOpen(false)}
                  accessibilityLabel="Close menu"
                >
                  <X
                    size={22}
                    color={COLORS.primary}
                  />
                </Pressable>
              </View>

              <Text style={styles.drawerLabel}>
                YOUR WORKSPACE
              </Text>

              {navigation.map(
                ({ label, icon: Icon }) => (
                  <Pressable
                    key={label}
                    style={[
                      styles.navItem,
                      activeView === label &&
                        styles.activeNav,
                    ]}
                    onPress={() =>
                      handleNavigation(label)
                    }
                    accessibilityRole="button"
                  >
                    <Icon
                      size={19}
                      color={
                        activeView === label
                          ? COLORS.buttonText
                          : COLORS.primary
                      }
                    />

                    <Text
                      style={[
                        styles.navText,
                        activeView === label &&
                          styles.activeNavText,
                      ]}
                    >
                      {label}
                    </Text>
                  </Pressable>
                )
              )}

              <View style={styles.drawerDivider} />

              <View style={styles.sectionHeader}>
                <Text style={styles.drawerLabel}>
                  MY FOLDERS
                </Text>

                <Pressable
                  onPress={() => {
                    setMenuOpen(false);
                    setFolderModal(true);
                  }}
                  accessibilityLabel="New folder"
                >
                  <Plus
                    size={18}
                    color={COLORS.gold}
                  />
                </Pressable>
              </View>

              {folders.map((folder) => (
                <Pressable
                  key={folder}
                  style={styles.navItem}
                  onPress={() => openFolder(folder)}
                >
                  <Folder
                    size={17}
                    color={COLORS.gold}
                  />

                  <Text style={styles.navText}>
                    {folder}
                  </Text>
                </Pressable>
              ))}

              <View style={styles.securityCard}>
                <ShieldCheck
                  size={24}
                  color={COLORS.gold}
                />

                <Text style={styles.securityTitle}>
                  Security first.
                </Text>

                <Text style={styles.securityText}>
                  Encryption and secure vault access
                  will be connected in a later stage.
                </Text>
              </View>

              <Pressable
                style={styles.navItem}
                onPress={() => {
                  setMenuOpen(false);

                    router.push("/settings");
                }}
              >
                <Settings
                  size={19}
                  color={COLORS.primary}
                />

                <Text style={styles.navText}>
                  Settings
                </Text>
              </Pressable>

              <Pressable
                style={styles.navItem}
                onPress={() => {
                  setMenuOpen(false);
                  router.replace("/login");
                }}
              >
                <LogOut
                  size={19}
                  color={COLORS.primary}
                />

                <Text style={styles.navText}>
                  Back to login
                </Text>
              </Pressable>
            </ScrollView>
          </SafeAreaView>
        </View>
      </Modal>

      {/* Create folder modal */}

      <Modal
        visible={folderModal}
        transparent
        animationType="fade"
        onRequestClose={() => setFolderModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.sectionTitle}>
              Create a folder
            </Text>

            <Text style={styles.subtitle}>
              Give your files a little space.
            </Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Enter folder name"
              placeholderTextColor={COLORS.muted}
              value={folderName}
              onChangeText={setFolderName}
              accessibilityLabel="Folder name"
            />

            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelButton}
                onPress={() => {
                  setFolderName("");
                  setFolderModal(false);
                }}
              >
                <Text style={styles.navText}>
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                style={styles.createButton}
                onPress={handleCreateFolder}
              >
                <Text style={styles.uploadText}>
                  Create folder
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <FilePreview
        file={previewFile}
        onClose={() => setPreviewFile(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  topbar: {
    minHeight: 60,
    paddingHorizontal: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  topbarLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  breadcrumb: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 9,
    letterSpacing: 0.5,
    color: COLORS.muted,
  },

  currentPage: {
    fontFamily: "DMSans_500Medium",
    fontSize: 11,
    color: COLORS.primary,
    flexShrink: 1,
  },

  topbarRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  avatar: {
    width: 33,
    height: 33,
    borderRadius: 17,
    backgroundColor: "#e5ddcb",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    fontFamily: "DMSans_700Bold",
    color: COLORS.primary,
    fontSize: 14,
  },

  content: {
    padding: 18,
    paddingBottom: 30,
  },

  eyebrow: {
    fontFamily: "DMSans_700Bold",
    fontSize: 9,
    letterSpacing: 1.7,
    color: COLORS.gold,
    marginBottom: 6,
  },

  heading: {
    fontFamily: "PlayfairDisplay_400Regular",
    fontSize: 28,
    lineHeight: 36,
    color: COLORS.primary,
  },

  subtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.muted,
    marginTop: 5,
  },

  uploadButton: {
    backgroundColor: COLORS.button,
    borderRadius: 9,
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 16,
  },

  uploadText: {
    fontFamily: "DMSans_600SemiBold",
    color: COLORS.buttonText,
    fontSize: 13,
  },

  notice: {
    backgroundColor: "#f1ede3",
    borderRadius: 8,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 12,
  },

  noticeText: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: COLORS.primary,
  },

  hero: {
    marginTop: 20,
    borderRadius: 13,
    padding: 20,
    backgroundColor: COLORS.secondary,
    overflow: "hidden",
  },

  heroOverline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 13,
  },

  heroLabel: {
    fontFamily: "DMSans_700Bold",
    fontSize: 9,
    letterSpacing: 1.2,
    color: "#d8c394",
  },

  heroTitle: {
    fontFamily: "PlayfairDisplay_400Regular",
    fontSize: 25,
    color: COLORS.background,
    lineHeight: 34,
  },

  heroGold: {
    fontFamily: "PlayfairDisplay_400Regular",
    fontSize: 21,
    color: "#d8c394",
    lineHeight: 30,
  },

  heroDescription: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: "#ded8ca",
    lineHeight: 19,
    marginTop: 12,
    maxWidth: "85%",
  },

  heroButton: {
    alignSelf: "flex-start",
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 6,
    paddingHorizontal: 12,
    backgroundColor: COLORS.background,
    marginTop: 16,
  },

  heroButtonText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 11,
    color: COLORS.primary,
  },

  heroDecoration: {
    position: "absolute",
    bottom: -15,
    right: -15,
    width: 106,
    height: 106,
    borderRadius: 53,
    borderWidth: 1,
    borderColor: "#ad8c4560",
    alignItems: "center",
    justifyContent: "center",
    opacity: 0.65,
  },

  heroRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: "#ad8c4580",
    alignItems: "center",
    justifyContent: "center",
  },

  statsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 16,
  },

  statCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    padding: 10,
    gap: 7,
  },

  statLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 10,
    color: COLORS.muted,
  },

  statValue: {
    fontFamily: "PlayfairDisplay_600SemiBold",
    fontSize: 21,
    color: COLORS.primary,
  },

  section: {
    marginTop: 26,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },

  sectionTitle: {
    fontFamily: "PlayfairDisplay_400Regular",
    fontSize: 23,
    color: COLORS.primary,
  },

  textAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    minHeight: 44,
  },

  actionText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 11,
    color: COLORS.gold,
  },

  folderGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 14,
  },

  folderCard: {
    flexGrow: 1,
    width: "30%",
    minWidth: 90,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    padding: 12,
  },

  folderIcon: {
    width: 42,
    height: 42,
    backgroundColor: "#f1ede3",
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  folderTitle: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 12,
    color: COLORS.primary,
  },

  folderCount: {
    fontFamily: "DMSans_400Regular",
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 4,
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    minHeight: 44,
    paddingHorizontal: 12,
    marginVertical: 14,
  },

  searchInput: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: COLORS.primary,
    paddingVertical: 10,
  },

  fileCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    padding: 12,
    marginBottom: 10,
  },

  fileTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  fileIcon: {
    width: 43,
    height: 43,
    borderRadius: 8,
    backgroundColor: "#f1ede3",
    alignItems: "center",
    justifyContent: "center",
  },

  fileInfo: {
    flex: 1,
  },

  fileName: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: COLORS.primary,
  },

  fileDetails: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 4,
  },

  fileDate: {
    fontFamily: "DMSans_400Regular",
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 3,
  },

  fileActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    marginTop: 8,
  },

  fileAction: {
    width: 44,
    height: 44,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },

  empty: {
    alignItems: "center",
    paddingVertical: 30,
  },

  emptyTitle: {
    fontFamily: "PlayfairDisplay_500Medium",
    fontSize: 20,
    color: COLORS.primary,
    marginTop: 10,
  },

  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 20,
  },

  footerText: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    fontSize: 10,
    lineHeight: 16,
    color: COLORS.muted,
  },

  drawerOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
  },

  drawer: {
    width: "80%",
    maxWidth: 320,
    height: "100%",
    backgroundColor: "#f3f0e8",
    padding: 18,
  },

  drawerHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 30,
  },

  drawerBrand: {
    flex: 1,
    fontFamily: "PlayfairDisplay_600SemiBold",
    fontSize: 29,
    color: COLORS.primary,
  },

  gold: {
    color: COLORS.gold,
  },

  drawerLabel: {
    fontFamily: "DMSans_700Bold",
    fontSize: 10,
    letterSpacing: 1.5,
    color: COLORS.muted,
    marginBottom: 12,
  },

  navItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 46,
    borderRadius: 7,
    paddingHorizontal: 12,
    marginBottom: 4,
  },

  navText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: COLORS.primary,
  },

  activeNav: {
    backgroundColor: COLORS.secondary,
  },

  activeNavText: {
    color: COLORS.buttonText,
  },

  drawerDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 22,
  },

  securityCard: {
    backgroundColor: "#e8e3d6",
    padding: 15,
    borderRadius: 9,
    marginVertical: 22,
  },

  securityTitle: {
    fontFamily: "DMSans_700Bold",
    fontSize: 14,
    color: COLORS.primary,
    marginTop: 8,
  },

  securityText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: COLORS.muted,
    lineHeight: 18,
    marginTop: 5,
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.35)",
    padding: 24,
  },

  modalCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: COLORS.background,
    padding: 24,
    borderRadius: 14,
  },

  modalInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    minHeight: 46,
    paddingHorizontal: 12,
    fontFamily: "DMSans_400Regular",
    color: COLORS.primary,
    marginVertical: 18,
  },

  modalActions: {
    flexDirection: "row",
    gap: 10,
  },

  cancelButton: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },

  createButton: {
    flex: 1,
    minHeight: 44,
    backgroundColor: COLORS.button,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
});
