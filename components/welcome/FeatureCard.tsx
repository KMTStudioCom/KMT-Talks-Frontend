"use client";
import React from "react";

interface FeatureCardProps {
  icon: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
  meta?: React.ReactNode; // 右上角補充資訊（例如餘額）
  cta?: React.ReactNode; // 主要行動按鈕
}

export default function FeatureCard({
  icon,
  title,
  subtitle,
  children,
  meta,
  cta,
}: FeatureCardProps) {
  return (
    <div className="h-full">
      <div className="flex h-full flex-col gap-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="from-surface-2 to-surface-3 flex size-12 shrink-0 items-center justify-center rounded-md bg-gradient-to-b dark:bg-gradient-to-t">
              {icon}
            </div>
            <div className="min-w-0">
              <div className="text-xl font-medium">{title}</div>
              {subtitle ? (
                <div className="text-sm font-[350] opacity-80">{subtitle}</div>
              ) : null}
            </div>
          </div>
          {meta ? <div className="shrink-0">{meta}</div> : null}
        </div>

        {/* Body */}
        {children ? (
          <div className="text-sm leading-relaxed font-[350] opacity-80">
            {children}
          </div>
        ) : null}

        {/* CTA */}
        {cta ? <div className="mt-auto">{cta}</div> : null}
      </div>
    </div>
  );
}
