"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { AdminPageLayout } from "./admin-page-layout";
import { ActionBar, ActionBarButton } from "./action-bar";

interface OverviewPageProps {
  onNavigate?: (tabId: string) => void;
}

export function OverviewPage({ onNavigate }: OverviewPageProps) {

  return (
    <AdminPageLayout
      breadcrumbs={[{ label: "系统概览", icon: BarChart3 }]}
      onNavigate={onNavigate}
    >
      <div className="space-y-6">
        {/* ActionBar - 标题和刷新按钮 */}
        <ActionBar title="系统概览" description="查看系统的整体运行状况" />
      </div>
    </AdminPageLayout>
  );
}
