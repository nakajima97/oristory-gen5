type PopStateInterceptor = (event: PopStateEvent) => void;

const interceptors = new Set<PopStateInterceptor>();

// window に届く popstate は、capture の有無に関係なく登録した順に呼ばれるブラウザがある。
// Inertia より先に受け取るには、Inertia の初期化より前にこのモジュールを読み込む必要がある
window.addEventListener('popstate', (event) => {
    for (const interceptor of interceptors) {
        interceptor(event);
    }
});

/** Inertia がページを切り替えるより先に popstate を受け取る。戻り値を呼ぶと解除する */
export function interceptPopState(interceptor: PopStateInterceptor) {
    interceptors.add(interceptor);

    return () => {
        interceptors.delete(interceptor);
    };
}
