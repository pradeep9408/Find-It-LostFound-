import api from './api';
import type { ImageResponse } from '../types';

const imageService = {
  /**
   * Upload up to 3 images for a lost item.
   * Sends multipart/form-data.
   */
  uploadForLostItem: async (
    lostItemId: number,
    files: File[]
  ): Promise<ImageResponse[]> => {
    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));
    const res = await api.post<ImageResponse[]>(
      `/lost-items/${lostItemId}/images`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return res.data;
  },

  /**
   * Upload up to 3 images for a found item.
   */
  uploadForFoundItem: async (
    foundItemId: number,
    files: File[]
  ): Promise<ImageResponse[]> => {
    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));
    const res = await api.post<ImageResponse[]>(
      `/found-items/${foundItemId}/images`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return res.data;
  },

  /** Delete a single image by its ID. */
  deleteImage: async (imageId: number): Promise<void> => {
    await api.delete(`/images/${imageId}`);
  },
};

export default imageService;
