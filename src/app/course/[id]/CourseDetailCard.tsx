"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronDown, ChevronUp } from "lucide-react"

const MOBILE_COLLAPSED_MAX_HEIGHT = 124
const LAPTOP_COLLAPSED_MAX_HEIGHT = 400
const LAPTOP_MEDIA_QUERY = "(min-width: 1024px)"
const OVERFLOW_TOLERANCE = 4

interface CourseDetailCardProps {
  description?: string | null
}

export default function CourseDetailCard({ description }: CourseDetailCardProps) {
  const contentRef = useRef<HTMLDivElement>(null)
  const [isExpanded, setIsExpanded] = useState(false)
  const [isOverflowing, setIsOverflowing] = useState(false)

  const content = description || "ไม่มีรายละเอียดเพิ่มเติม"

  useEffect(() => {
    const el = contentRef.current
    if (!el) return

    const mediaQuery = window.matchMedia(LAPTOP_MEDIA_QUERY)

    const checkOverflow = () => {
      const collapsedMaxHeight = mediaQuery.matches
        ? LAPTOP_COLLAPSED_MAX_HEIGHT
        : MOBILE_COLLAPSED_MAX_HEIGHT
      setIsOverflowing(el.scrollHeight > collapsedMaxHeight + OVERFLOW_TOLERANCE)
    }

    checkOverflow()

    const observer = new ResizeObserver(checkOverflow)
    observer.observe(el)
    mediaQuery.addEventListener("change", checkOverflow)

    return () => {
      observer.disconnect()
      mediaQuery.removeEventListener("change", checkOverflow)
    }
  }, [content])

  return (
    <div className="bg-white rounded-[1.5rem] p-5 md:p-6 shadow-sm">
      <h3 className="text-sm font-bold text-gray-400 mb-3 tracking-wide">รายละเอียด</h3>

      <div className="relative">
        <div
          ref={contentRef}
          className={
            isExpanded
              ? "text-xs sm:text-sm md:text-[14px] text-gray-700 leading-relaxed font-normal whitespace-pre-line overflow-hidden transition-all duration-300"
              : "text-xs sm:text-sm md:text-[14px] text-gray-700 leading-relaxed font-normal whitespace-pre-line overflow-hidden transition-all duration-300 max-h-[124px] lg:max-h-[300px]"
          }
        >
          {content}
        </div>

        {isOverflowing && !isExpanded && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white via-white/80 to-transparent" />
        )}
      </div>

      {isOverflowing && (
        <div className="mt-3 pt-2 border-t border-gray-100 flex justify-center">
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#304B65] hover:text-[#1D2633] transition-colors cursor-pointer py-1 px-3 rounded-lg hover:bg-gray-50"
          >
            {isExpanded ? (
              <>
                <span>ย่อรายละเอียด</span>
                <ChevronUp size={16} />
              </>
            ) : (
              <>
                <span>ดูเพิ่มเติม</span>
                <ChevronDown size={16} />
              </>
            )}
          </button>
        </div>
      )}
    </div>
  )
}
