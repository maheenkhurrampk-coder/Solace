import emailjs from '@emailjs/browser';

async function fetchAiResponse(message: string) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Chat API error ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  return data.text;
}

async function sendQuotaNotification(errorMessage: string) {
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  if (!serviceId || !templateId || !publicKey) {
    console.warn("EmailJS not configured. Skipping notification.");
    return;
  }

  try {
    await emailjs.send(
      serviceId,
      templateId,
      {
        to_email: 'abbas585@gmail.com',
        subject: `Solace API Alert: ${errorMessage.substring(0, 50)}...`,
        error_message: errorMessage,
        timestamp: new Date().toLocaleString(),
      },
      publicKey
    );
    console.log("Quota notification sent successfully.");
  } catch (error) {
    console.error("Failed to send quota notification:", error);
  }
}

export async function sendMessage(message: string) {
  try {
    const botText = await fetchAiResponse(message);
    return botText;
  } catch (error: any) {
    console.error('Error sending message to chat API:', error);
    
    const errorMsg = error?.message || String(error);
    if (errorMsg.includes('429') || errorMsg.includes('quota') || errorMsg.includes('API key')) {
      await sendQuotaNotification(errorMsg);
    }

    return "I'm sorry, I'm having a little trouble connecting right now. But I'm still here with you. Could you try saying that again?";
  }
}
