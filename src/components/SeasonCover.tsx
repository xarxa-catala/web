import { Show, createSignal } from "solid-js"
import { currentShow } from "~/config"
import { removeNumericPrefix } from "~/utils"

export function SeasonCover(
    props: {
        name: string,
        imageUrl: string | undefined,
        disabled: boolean,
    }
) {
    const [showAlternativeUi, setShowAlternativeUi] = createSignal(false)
    const nameTrimmed = removeNumericPrefix(props.name)

    return <div class="group flex flex-col items-center cursor-pointer relative w-32">
        <div class="w-full h-48 rounded-lg overflow-clip">
            <Show
                when={!showAlternativeUi() && props.imageUrl != undefined}
                fallback={
                    <div class="bg-slate-700 w-full h-full group-hover:scale-110 transition-transform duration-200">
                        <img src={currentShow.logo} class={`w-full h-full object-contain ${props.disabled ? "grayscale" : ""}`} />
                    </div>
                }
            >
                <img
                    class={`w-full h-full hover:scale-110 transition-transform duration-200 ${props.disabled ? "grayscale" : ""}`}
                    src={props.imageUrl}
                    onError={() => setShowAlternativeUi(true)}
                />
            </Show>
        </div>
        <p class="text-sm mt-2 mb-3">{nameTrimmed}</p>
    </div>
}
