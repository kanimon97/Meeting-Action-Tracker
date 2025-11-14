import { ActionItem } from "../types";

const API_BASE_URL = 'http://localhost:5000'; // Adjust if your backend runs elsewhere

export const processTranscriptFile = async (file: File): Promise<ActionItem[]> => {
  const formData = new FormData();
  formData.append('transcript', file);

  try {
    const response = await fetch(`${API_BASE_URL}/api/process`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'An unknown error occurred.' }));
      throw new Error(errorData.error || `Server responded with status: ${response.status}`);
    }

    const result = await response.json();

    if (result.message && result.actions.length === 0) {
        throw new Error(result.message);
    }

    if (Array.isArray(result.actions)) {
        return result.actions;
    } else {
        throw new Error("Invalid data format received from the server.");
    }
  } catch (error) {
    console.error('Error processing file:', error);
    throw error; // Re-throw the error to be caught by the calling component
  }
};

export const sendActionItemsEmail = async (
  email: string,
  actions: ActionItem[]
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/send-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, actions }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Failed to send email');
    }

    return result;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};