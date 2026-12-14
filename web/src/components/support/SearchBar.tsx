"use client";

import { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface SearchBarProps {
  query: string;
  loading: boolean;
  onQueryChange: (val: string) => void;
  onSearch: () => void;
  onClear: () => void;
}

export function SearchBar({
  query,
  loading,
  onQueryChange,
  onSearch,
  onClear,
}: SearchBarProps) {
  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!loading) {
      onSearch();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search by phone, order ID (e.g. DB10231), or AWB (e.g. DL883201)"
          className="border-[#E6DCD0] bg-white text-[#2C1A12]"
          disabled={loading}
        />
        <div className="flex gap-2">
          <Button
            type="submit"
            disabled={loading}
            className="bg-[#3B2316] text-[#FAF6F0] hover:bg-[#2C1A12]"
          >
            {loading ? "Searching..." : "Search"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onClear}
            disabled={loading}
            className="border-[#C89B6E] text-[#3B2316] hover:bg-[#F3E9DC]"
          >
            Clear
          </Button>
        </div>
      </div>
      <p className="text-xs text-[#6E5343]">
        Search by phone, order ID, or AWB.
      </p>
    </form>
  );
}
