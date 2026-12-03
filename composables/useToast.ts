export const useToast = () => {
  const message = useState('boutique-toast-message', () => '')
  const show = (nextMessage: string, duration = 3200) => {
    message.value = nextMessage
    if (import.meta.client) window.setTimeout(() => { if (message.value === nextMessage) message.value = '' }, duration)
  }
  return { message, show }
}
