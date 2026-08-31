'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle } from 'lucide-react';
import axios from 'axios';

export function StockAlerts() {
  const [lowStockParts, setLowStockParts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLowStockParts();
  }, []);

  const fetchLowStockParts = async () => {
    try {
      const response = await axios.get('/api/spare-parts?lowStock=true&perPage=10');
      setLowStockParts(response.data.data.spareParts);
    } catch (error) {
      console.error('Failed to fetch low stock parts:', error);
    } finally {
      setLoading(false);
    }
  };

  if (lowStockParts.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-yellow-600" />
          تنبيهات المخزون المنخفض
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {lowStockParts.map((part) => (
            <div
              key={part._id}
              className="flex items-center justify-between rounded-lg border p-3"
            >
              <div>
                <div className="font-medium text-sm">{part.name}</div>
                <div className="text-xs text-muted-foreground">
                  {part.partNumber}
                </div>
              </div>
              <div className="text-right">
                <Badge className="bg-red-100 text-red-800">
                  {part.quantity} {part.unit}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}