"use client";

import React, { useState } from "react";
import { X, Plus } from "lucide-react";
import type { MedievalTopic } from "@/types/topic";

interface NewTopicModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (topic: MedievalTopic) => void;
}

const REGIONS = [
  "神圣罗马帝国",
  "低地与勃艮第",
  "法兰西地方",
  "意大利城邦",
  "不列颠与北欧",
  "东欧与伊比利亚",
];

const TONES = ["荒诞搞笑", "残暴暗黑", "魔幻法理", "奇葩传奇"];
const ENTITY_TYPES = ["人物传记", "离谱事件", "领主互撕"];

export default function NewTopicModal({
  open,
  onClose,
  onCreated,
}: NewTopicModalProps) {
  const [hookTitle, setHookTitle] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [originalName, setOriginalName] = useState("");
  const [era, setEra] = useState("");
  const [region, setRegion] = useState(REGIONS[0]);
  const [nobilityRank, setNobilityRank] = useState("帝国伯爵");
  const [entityType, setEntityType] = useState(ENTITY_TYPES[0]);
  const [tone, setTone] = useState(TONES[0]);
  const [summary, setSummary] = useState("");
  const [openingHook, setOpeningHook] = useState("");
  const [historicalSetup, setHistoricalSetup] = useState("");
  const [climaxActs, setClimaxActs] = useState("");
  const [twistAndAftermath, setTwistAndAftermath] = useState("");
  const [keywordsText, setKeywordsText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!hookTitle.trim() || !subjectName.trim() || !summary.trim()) {
      setError("请至少填写爆款标题、核心历史主体名称与离谱看点摘要。");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/topics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hookTitle,
          subjectName,
          originalName: originalName || subjectName,
          era: era || "中世纪",
          region,
          nobilityRank,
          entityType,
          tone,
          summary,
          scriptOutline: {
            openingHook,
            historicalSetup,
            climaxActs,
            twistAndAftermath,
            researchKeywords: keywordsText
              .split(/[,，]/)
              .map((s) => s.trim())
              .filter(Boolean),
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "提交失败");
        return;
      }

      onCreated(data.topic);
      setHookTitle("");
      setSubjectName("");
      setOriginalName("");
      setEra("");
      setSummary("");
      setOpeningHook("");
      setHistoricalSetup("");
      setClimaxActs("");
      setTwistAndAftermath("");
      setKeywordsText("");
      onClose();
    } catch {
      setError("网络请求失败，请检查服务器连接。");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-6 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-stone-300 bg-[#FAF7F0] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-stone-300 bg-[#F1EBD9] px-5 py-3.5">
          <h2 className="font-editorial text-lg font-bold text-stone-900">
            录入自建新选题（追加到第 101+ 号）
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-stone-600 hover:bg-stone-200/70"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-4 overflow-y-auto px-5 py-5 text-sm"
        >
          {error && (
            <div className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              爆款视频标题钩子 *
            </label>
            <input
              type="text"
              required
              value={hookTitle}
              onChange={(e) => setHookTitle(e.target.value)}
              placeholder="例如：为了多收一块盐税，这名德国主教竟带着农奴半夜拆了邻国修道院..."
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#8B1E24] focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                真实历史人物 / 事件名 *
              </label>
              <input
                type="text"
                required
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                placeholder="例如：帕绍盐税世仇"
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#8B1E24] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                外文考据原名（德/法/拉丁/英）
              </label>
              <input
                type="text"
                value={originalName}
                onChange={(e) => setOriginalName(e.target.value)}
                placeholder="例如：Passauer Salzkrieg"
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#8B1E24] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                所属区域
              </label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm focus:border-[#8B1E24] focus:outline-none"
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                风格分类
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm focus:border-[#8B1E24] focus:outline-none"
              >
                {TONES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                选题类型
              </label>
              <select
                value={entityType}
                onChange={(e) => setEntityType(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm focus:border-[#8B1E24] focus:outline-none"
              >
                {ENTITY_TYPES.map((et) => (
                  <option key={et} value={et}>
                    {et}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                爵位 / 身份
              </label>
              <input
                type="text"
                value={nobilityRank}
                onChange={(e) => setNobilityRank(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#8B1E24] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                发生年代
              </label>
              <input
                type="text"
                value={era}
                onChange={(e) => setEra(e.target.value)}
                placeholder="例如：1398–1405"
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#8B1E24] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-700">
              核心离谱事实摘要 *
            </label>
            <textarea
              rows={3}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="概括为什么这件事/这个人特别离谱、值得扩写成半小时稿子..."
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#8B1E24] focus:outline-none"
            />
          </div>

          <div className="space-y-2 rounded-lg border border-stone-200 bg-white/70 p-3">
            <div className="text-xs font-bold text-stone-700">
              30分钟扩写大纲（选填，留空将生成标准模板）
            </div>
            <input
              type="text"
              value={openingHook}
              onChange={(e) => setOpeningHook(e.target.value)}
              placeholder="第一幕 0-3min 开篇钩子..."
              className="w-full rounded border border-stone-300 bg-white px-2.5 py-1.5 text-xs focus:outline-none"
            />
            <input
              type="text"
              value={historicalSetup}
              onChange={(e) => setHistoricalSetup(e.target.value)}
              placeholder="第二幕 3-10min 制度与背景铺垫..."
              className="w-full rounded border border-stone-300 bg-white px-2.5 py-1.5 text-xs focus:outline-none"
            />
            <input
              type="text"
              value={climaxActs}
              onChange={(e) => setClimaxActs(e.target.value)}
              placeholder="第三幕 10-22min 核心冲突与荒诞升级..."
              className="w-full rounded border border-stone-300 bg-white px-2.5 py-1.5 text-xs focus:outline-none"
            />
            <input
              type="text"
              value={twistAndAftermath}
              onChange={(e) => setTwistAndAftermath(e.target.value)}
              placeholder="第四幕 22-30min 结局反转与历史余波..."
              className="w-full rounded border border-stone-300 bg-white px-2.5 py-1.5 text-xs focus:outline-none"
            />
            <input
              type="text"
              value={keywordsText}
              onChange={(e) => setKeywordsText(e.target.value)}
              placeholder="外文考据关键词，用逗号分隔"
              className="w-full rounded border border-stone-300 bg-white px-2.5 py-1.5 text-xs focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B1E24] px-4 py-2 text-xs font-semibold text-white hover:bg-[#73161B] disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {submitting ? "保存中..." : "录入数据库"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
