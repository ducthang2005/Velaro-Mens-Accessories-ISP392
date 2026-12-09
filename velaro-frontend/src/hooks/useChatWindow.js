import { useState, useRef, useCallback, useLayoutEffect } from "react";

/**
 * Windowed chat message list hook with scroll-up pagination and smart auto-scroll.
 *
 * Keeps at most `visibleCount` (default 30) latest messages rendered, loads older
 * messages in chunks of `pageSize` while preserving scroll position, and only
 * auto-scrolls to the bottom on ticket switch or when the user is already near
 * the bottom of the thread.
 */
export default function useChatWindow(messages = [], resetKey, pageSize = 30) {
    const safeMessages = Array.isArray(messages) ? messages : [];

    const [windowState, setWindowState] = useState({ key: resetKey, count: pageSize });
    const containerRef = useRef(null);
    const prevScrollHeightRef = useRef(null);
    const prevResetKeyRef = useRef(resetKey);
    const prevMsgLengthRef = useRef(0);
    const shouldStickToBottomRef = useRef(true);

    const effectiveVisibleCount =
        windowState.key === resetKey ? windowState.count : pageSize;
    const totalCount = safeMessages.length;
    const hasMore = totalCount > effectiveVisibleCount;
    const visibleMessages = hasMore
        ? safeMessages.slice(-effectiveVisibleCount)
        : safeMessages;

    const loadMore = useCallback(() => {
        if (!hasMore || !containerRef.current || prevScrollHeightRef.current !== null) {
            return;
        }
        prevScrollHeightRef.current = containerRef.current.scrollHeight;
        setWindowState((prev) => ({
            key: resetKey,
            count: (prev.key === resetKey ? prev.count : pageSize) + pageSize,
        }));
    }, [hasMore, pageSize, resetKey]);

    const handleScroll = useCallback(
        (e) => {
            const el = e.currentTarget;
            shouldStickToBottomRef.current =
                el.scrollHeight - el.scrollTop - el.clientHeight < 120;

            if (el.scrollTop <= 40 && hasMore) {
                loadMore();
            }
        },
        [hasMore, loadMore]
    );

    useLayoutEffect(() => {
        if (prevResetKeyRef.current !== resetKey) {
            prevResetKeyRef.current = resetKey;
            prevScrollHeightRef.current = null;
            prevMsgLengthRef.current = 0;
            shouldStickToBottomRef.current = true;
            setWindowState({ key: resetKey, count: pageSize });
        }

        const el = containerRef.current;
        if (!el) return;

        if (prevScrollHeightRef.current !== null) {
            const diff = el.scrollHeight - prevScrollHeightRef.current;
            if (diff > 0) {
                el.scrollTop += diff;
            }
            prevScrollHeightRef.current = null;
            prevMsgLengthRef.current = totalCount;
            return;
        }

        if (totalCount > prevMsgLengthRef.current) {
            if (shouldStickToBottomRef.current || prevMsgLengthRef.current === 0) {
                el.scrollTop = el.scrollHeight;
                shouldStickToBottomRef.current = true;
            }
        }
        prevMsgLengthRef.current = totalCount;
    }, [resetKey, pageSize, totalCount, windowState]);

    return {
        containerRef,
        visibleMessages,
        hasMore,
        totalCount,
        loadMore,
        handleScroll,
    };
}
