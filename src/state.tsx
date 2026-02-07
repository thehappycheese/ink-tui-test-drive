import {} from 'nodegit';
import { create } from 'zustand';


type AppState = {
    type: "initial",
} | {
    type: "pre-git-init",
    repo_directory: string,
} | {
    type: "pre-remote",
    repo_directory: string,
} | {
    type: "ready"
    repo_directory: string,
    url_remote: string,
}

type AppStore = {
    state: AppState,
    attempt_restore: () => void
    load_folder: (repo_directory: string) => void,
    git_init: ()=>void,
    clone_remote: (url_remote: string) => void,
    publish: (url_remote: string) => void
}

export const useAppStore = create<AppStore>((set, get) => (
    {
        state:{type:"initial"},
        attempt_restore(){
            const store = get();
            if (store.state.type !== "initial") return;
            // fail for now    
        },
        load_folder(repo_directory) {
            set(store=>({
                state:{type:"pre-git-init", repo_directory}
            }))
        },
        git_init(){
            const store = get();
            if (store.state.type !== "pre-git-init") return;
            set({state:{type:"pre-remote", repo_directory:store.state.repo_directory}})
        },
        clone_remote(url_remote) {
            const store = get();
            if(store.state.type!=="pre-git-init") return;
            set({state:{type:"ready", url_remote, repo_directory:store.state.repo_directory}})
        },
        publish(url_remote) {
            const store = get();
            if (store.state.type !== "pre-remote") return;
            set({state:{type:"ready", url_remote, repo_directory:store.state.repo_directory}});
        }
    }
));
