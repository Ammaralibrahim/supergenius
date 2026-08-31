'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { formatDateTime } from '@/lib/utils/date';
import axios from 'axios';
import { toast } from 'sonner';
import { Loader2, MessageSquare } from 'lucide-react';

interface CommentsProps {
  requestId: string;
}

export function Comments({ requestId }: CommentsProps) {
  const [comments, setComments] = useState<any[]>([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchComments();
  }, [requestId]);

  const fetchComments = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/requests/${requestId}/comments`);
      setComments(response.data.data.comments);
    } catch (error) {
      console.error('Failed to fetch comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!content.trim()) return;

    setSubmitting(true);
    try {
      await axios.post(`/api/requests/${requestId}/comments`, { content });
      toast.success('تمت إضافة التعليق بنجاح');
      setContent('');
      fetchComments();
    } catch (error: any) {
      const message = error.response?.data?.error || 'حدث خطأ أثناء إضافة التعليق';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          التعليقات
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="أضف تعليقاً..."
            rows={3}
          />
          <Button onClick={handleSubmit} disabled={submitting || !content.trim()}>
            {submitting && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
            إضافة تعليق
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center py-4">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : comments.length === 0 ? (
          <div className="text-center py-4 text-muted-foreground">
            لا توجد تعليقات
          </div>
        ) : (
          <div className="space-y-4">
            {comments.map((comment) => (
              <div key={comment._id} className="flex gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarFallback>{comment.user?.name?.charAt(0) || 'م'}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{comment.user?.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDateTime(comment.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm">{comment.content}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}