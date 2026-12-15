import { Avatar, Style } from "@dicebear/core"
import gaze from "@dicebear/styles/gaze.json"
import Image from "next/image"

import { cn } from "@/lib/utils"

// Parse the style once: the constructor validates it, so every render only
// resolves the seed against an already parsed style.
const gazeStyle = new Style(gaze)

function ChatAvatar({
  seed,
  animated = false,
  className,
}: {
  /** Deterministic seed for the face. */
  seed: string
  /** Turns on the style's eyes-wander, blink and hop animation. */
  animated?: boolean
  /** Callers can resize the avatar, e.g. `size-10`. */
  className?: string
}) {
  const avatar = new Avatar(gazeStyle, { seed, animation: animated })

  return (
    <Image
      src={avatar.toDataUri()}
      alt=""
      width={32}
      height={32}
      className={cn("size-8 shrink-0", className)}
    />
  )
}

export { ChatAvatar }
