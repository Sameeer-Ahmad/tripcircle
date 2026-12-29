import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { changeEvent, getTripTopic, type TripNews } from "@/lib/live";
import { createClient } from "@/lib/supabase/browser";

export function useLiveTrip(tripId: string, myId: string) {
  const router = useRouter();
  const showToast = useToast();
  const [onlineIds, setOnlineIds] = useState<string[]>([]);

  useEffect(() => {
    if (!myId) return;

    let isClosed = false;
    const supabase = createClient();
    const channel = supabase.channel(getTripTopic(tripId), {
      config: { private: true, presence: { key: myId } },
    });

    function handleNews({ userId, text }: TripNews) {
      router.refresh();
      if (text && userId !== myId) showToast({ message: text });
    }

    channel
      .on("broadcast", { event: changeEvent }, ({ payload }) =>
        handleNews(payload as TripNews),
      )
      .on("presence", { event: "sync" }, () =>
        setOnlineIds(Object.keys(channel.presenceState())),
      );

    async function connect() {
      await supabase.realtime.setAuth();
      if (isClosed) return;

      channel.subscribe((status, error) => {
        const isConnected = status === "SUBSCRIBED";
        const isRefused = error?.message.startsWith("Unauthorized");
        if (isConnected) channel.track({});
        else setOnlineIds([]);
        if (isConnected || isRefused) router.refresh();
      });
    }

    connect();
    return () => {
      isClosed = true;
      supabase.removeChannel(channel);
    };
  }, [tripId, myId, router, showToast]);

  return onlineIds;
}
