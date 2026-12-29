
import { createMemo } from "solid-js";
import { Show } from "solid-js"
import { currentShow } from "~/config";
import { parseEpisodeName } from "~/utils";


type EpisodeCoverProps = {
    name: string;
    index: number,
    thumbnail: string;
    description: string;
    watched: boolean;
    timestamp: number;
    duration: number;
    disabled: boolean;
    onWatchedChange: (watched: boolean) => void;
};

export function EpisodeCover(props: EpisodeCoverProps) {
    const progress = createMemo(() =>
        props.duration > 0
            ? Math.min(100, Math.max(0, (props.timestamp / props.duration) * 100))
            : 0
    );

    const showProgress = createMemo(() =>
        !props.watched &&
        props.timestamp > 0 &&
        props.duration > 0 &&
        props.timestamp < props.duration
    );

    const watchedLabel = createMemo(() =>
        props.watched ? "Marcar com a no vist" : "Marcar com a vist"
    );

    const episodeTitleParts = createMemo(() =>
        parseEpisodeName(props.name)
    )



    return (
        <div class={`relative flex flex-row
            h-24 min-h-24 lg:h-48 lg:min-h-48 my-2
            ${props.disabled ? "cursor-default" : "cursor-pointer hover:bg-slate-800 hover:border-slate-500"}
            rounded-lg border-transparent border-2
            w-full overflow-hidden`}>

            <div class="relative h-full w-40 lg:w-80 shrink-0
                        bg-blue-900 rounded-lg overflow-hidden
                        flex items-center justify-center">

                <object
                    class={`h-full w-full rounded-lg object-cover ${props.disabled ? "grayscale" : ""}`}
                    data={props.thumbnail}
                    type="image/png"
                >
                    <img
                        src={currentShow.logo}
                        alt={props.name}
                        class={`h-full w-full object-contain p-2 ${props.disabled ? "grayscale" : ""}`}
                    />
                </object>
                {/* Watched checkbox */}
                <button
                    type="button"
                    disabled={props.disabled}
                    aria-label={watchedLabel()}
                    aria-pressed={props.watched}
                    title={watchedLabel()}
                    class={`absolute top-2 right-2 w-7 h-7 rounded-md
                        flex items-center justify-center border-2 shadow-md
                        transition-colors
                        ${props.disabled ? "cursor-default" : "cursor-pointer"}
                        ${props.watched
                            ? "bg-yellow-500 border-yellow-700 text-white"
                            : "bg-gray-700/80 border-gray-400 text-transparent"
                        }
                        ${!props.watched && !props.disabled ? "hover:border-white" : ""}`}
                    onClick={(e) => {
                        e.stopPropagation();
                        if (!props.disabled) {
                            props.onWatchedChange(!props.watched);
                        }
                    }}
                >
                    {props.watched && (
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="3"
                            class="w-5 h-5"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                d="m5 12 4 4L19 6"
                            />
                        </svg>
                    )}
                </button>

                {/* Playback progress */}
                <Show when={showProgress()}>
                    <div class="absolute bottom-0 left-0 w-full h-1.5 bg-gray-600/80">
                        <div
                            class="h-full bg-yellow-500 transition-all duration-300"
                            style={{ width: `${progress()}%` }}
                        />
                    </div>
                </Show>
            </div>

            {/* Episode information */}
            <div class="ml-4 min-w-0 min-h-0 flex-1 overflow-hidden">
                <p class="ms-2 text-l mt-1 line-clamp-1">
                    {episodeTitleParts()?.epNum ?? props.index} - {episodeTitleParts()?.title}
                </p>

                <p class={`ms-2 mt-1 text-sm line-clamp-4 text-gray-300 ${props.description == null ? "italic" : "non-italic"
                    }`}>
                    {props.description || "Sense descripció"}
                </p>
            </div>
        </div>
    );
}
