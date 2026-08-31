'use client';

import { useState, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'sonner';

export function useRequest(requestId?: string) {
  const [request, setRequest] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRequest = useCallback(async () => {
    if (!requestId) return;

    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`/api/requests/${requestId}`);
      setRequest(response.data.data.request);
    } catch (error: any) {
      const message = error.response?.data?.error || 'فشل في تحميل الطلب';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [requestId]);

  const updateRequest = useCallback(
    async (data: any) => {
      if (!requestId) return;

      setLoading(true);
      setError(null);
      try {
        const response = await axios.put(`/api/requests/${requestId}`, data);
        setRequest(response.data.data.request);
        toast.success('تم تحديث الطلب بنجاح');
        return response.data.data.request;
      } catch (error: any) {
        const message = error.response?.data?.error || 'حدث خطأ أثناء تحديث الطلب';
        setError(message);
        toast.error(message);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [requestId]
  );

  const addComment = useCallback(
    async (content: string) => {
      if (!requestId) return;

      try {
        const response = await axios.post(`/api/requests/${requestId}/comments`, {
          content,
        });
        toast.success('تمت إضافة التعليق بنجاح');
        return response.data.data.comment;
      } catch (error: any) {
        const message = error.response?.data?.error || 'حدث خطأ أثناء إضافة التعليق';
        toast.error(message);
        throw error;
      }
    },
    [requestId]
  );

  const fetchActivity = useCallback(async () => {
    if (!requestId) return [];

    try {
      const response = await axios.get(`/api/requests/${requestId}/activity`);
      return response.data.data.activity;
    } catch (error) {
      console.error('Failed to fetch activity:', error);
      return [];
    }
  }, [requestId]);

  const fetchComments = useCallback(async () => {
    if (!requestId) return [];

    try {
      const response = await axios.get(`/api/requests/${requestId}/comments`);
      return response.data.data.comments;
    } catch (error) {
      console.error('Failed to fetch comments:', error);
      return [];
    }
  }, [requestId]);

  const fetchParts = useCallback(async () => {
    if (!requestId) return [];

    try {
      const response = await axios.get(`/api/requests/${requestId}/parts`);
      return response.data.data.parts;
    } catch (error) {
      console.error('Failed to fetch parts:', error);
      return [];
    }
  }, [requestId]);

  return {
    request,
    loading,
    error,
    fetchRequest,
    updateRequest,
    addComment,
    fetchActivity,
    fetchComments,
    fetchParts,
  };
}