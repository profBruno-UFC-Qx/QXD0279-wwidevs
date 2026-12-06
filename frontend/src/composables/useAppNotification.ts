import { ref } from 'vue';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export function useAppNotification() {
  const visible = ref(false);
  const message = ref('');
  const type = ref<NotificationType>('success');

  function notify(nextMessage: string, nextType: NotificationType = 'success') {
    message.value = nextMessage;
    type.value = nextType;
    visible.value = true;
  }

  return { visible, message, type, notify };
}
