import { Alert } from "react-native";

export function showFormAlert(message: string, title = "再確認一下") {
  Alert.alert(title, message);
}

export function showErrorAlert(message: string, title = "暫時沒成功") {
  Alert.alert(title, message);
}

export function showInfoAlert(message: string, title = "完成") {
  Alert.alert(title, message);
}

export function showDeleteConfirm(
  itemName: string,
  onConfirm?: () => void,
  title = "刪除內容"
) {
  Alert.alert(title, `確定要刪除「${itemName}」嗎？`, [
    { text: "取消", style: "cancel" },
    {
      text: "刪除",
      style: "destructive",
      onPress: onConfirm,
    },
  ]);
}
