import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import { colors } from "../../theme/tokens";
import { doctorStyles as s } from "../../theme/styles/routes/doctor.styles";
import type { AttachmentKind, MedicalRecordAttachment } from "../../utils/api/types";

const KIND_LABELS: Record<Extract<AttachmentKind, "before" | "after">, string> = {
  before: "Before treatment",
  after: "After treatment",
};

const CAMERA_TITLES: Record<"before" | "after", string> = {
  before: "Before",
  after: "After",
};

export function PhotoUploadSection({
  kind,
  attachments,
  consentId,
  uploading,
  onUpload,
}: {
  kind: Extract<AttachmentKind, "before" | "after">;
  attachments: MedicalRecordAttachment[];
  consentId: string | null;
  uploading: boolean;
  onUpload: (asset: ImagePicker.ImagePickerAsset) => Promise<void>;
}) {
  const [pending, setPending] = useState<ImagePicker.ImagePickerAsset | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  const pick = async (source: "camera" | "library") => {
    setError(null);
    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.7,
    };

    let result: ImagePicker.ImagePickerResult;
    try {
      if (source === "camera") {
        const permission =
          await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          setError("Camera permission is required to take a photo.");
          return;
        }
        result = await ImagePicker.launchCameraAsync(options);
      } else {
        result = await ImagePicker.launchImageLibraryAsync(options);
      }
    } catch {
      setError("Could not open the image picker on this device.");
      return;
    }

    if (result.canceled || !result.assets[0]) return;
    setPending(result.assets[0]);
  };

  const handleUpload = async () => {
    if (!pending || uploading) return;
    setError(null);
    try {
      await onUpload(pending);
      setPending(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload photo.");
    }
  };

  return (
    <View style={s.photoRow}>
      <Text style={s.sectionTitle}>{KIND_LABELS[kind]}</Text>

      {!consentId ? (
        <View style={s.warningBox}>
          <Text style={s.warningText}>
            No active photo consent on file. Upload is disabled until the
            patient signs an internal-record consent.
          </Text>
        </View>
      ) : null}

      {pending ? (
        <View style={s.photoRow}>
          <Image
            source={{ uri: pending.uri }}
            style={s.photoPreview}
            contentFit="cover"
            transition={120}
          />
          <View style={s.photoActions}>
            <Pressable
              style={[
                s.photoButton,
                (!consentId || uploading) && s.buttonDisabled,
              ]}
              disabled={!consentId || uploading}
              onPress={handleUpload}
            >
              <MaterialDesignIcons
                name="cloud-upload-outline"
                size={17}
                color={colors.white}
              />
              <Text style={s.photoButtonText}>
                {uploading ? "Uploading..." : `Save ${CAMERA_TITLES[kind]} photo`}
              </Text>
            </Pressable>
            <Pressable
              style={s.photoButtonGhost}
              disabled={uploading}
              onPress={() => setPending(null)}
            >
              <Text style={s.photoButtonGhostText}>Discard</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={s.photoActions}>
          {Platform.OS !== "web" ? (
            <Pressable
              style={[s.photoButton, !consentId && s.buttonDisabled]}
              disabled={!consentId}
              onPress={() => void pick("camera")}
            >
              <MaterialDesignIcons name="camera-outline" size={17} color={colors.white} />
              <Text style={s.photoButtonText}>Take photo</Text>
            </Pressable>
          ) : null}
          <Pressable
            style={[s.photoButton, !consentId && s.buttonDisabled]}
            disabled={!consentId}
            onPress={() => void pick("library")}
          >
            <MaterialDesignIcons
              name="image-outline"
              size={17}
              color={colors.white}
            />
            <Text style={s.photoButtonText}>Choose photo</Text>
          </Pressable>
        </View>
      )}

      {error ? <Text style={s.error}>{error}</Text> : null}

      {attachments.map((attachment) => (
        <View key={attachment.id} style={s.attachmentItem}>
          {attachment.signedUrl ? (
            <Image
              source={{ uri: attachment.signedUrl }}
              style={s.attachmentThumb}
              contentFit="cover"
              transition={120}
            />
          ) : (
            <View style={s.attachmentThumb} />
          )}
          <Text style={s.attachmentMeta}>
            Captured{" "}
            {new Date(attachment.capturedAt).toLocaleString()}
          </Text>
        </View>
      ))}
    </View>
  );
}
