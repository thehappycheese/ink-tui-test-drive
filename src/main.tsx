import { withFullScreen } from "fullscreen-ink";
import { Box, Text, useApp, useInput } from 'ink';
import { useEffect, useReducer, useRef, useState } from 'react';


import { close_border_style } from "./components/close_border_style";
import { MouseProvider, useMouseInput } from "./hooks/MouseProvider";
import { select_directory } from "./pick_folder";
import { useRenderPosition } from "./hooks/useRenderPosition";
import { Button } from "./components/Button";
import { useAppStore } from "./state";









const App = () => {
    const [, forceUpdate] = useReducer(x => x + 1, 0);
    const ref = useRef()
    const store = useAppStore()
    const [txt, set_txt] = useState("");
    const app = useApp();


    useInput((input, key) => {
        if ((input === 'q' && key.ctrl) || key.escape) {
            app.exit();
        }
    });
    useEffect(()=>{
        const t = setTimeout(()=>{
            if(ref.current){
                forceUpdate()
            }
        },100);
        return ()=>clearTimeout(t);
    },[])


    return <Box ref={ref} display="flex" flexDirection="row" flexGrow={1} alignItems="stretch" justifyContent="center" gap={1}>
        <Box width={25} flexShrink={0}  flexDirection="column" justifyContent="flex-start">
            <Button onClick={async ()=>{
                const dir = await select_directory()
                // console.log(dir);
                // app.exit()
                store.load_folder(dir)
            }}>Pick Folder</Button>
            <Button onClick={ ()=>{
                store.clone_remote("https://blah")
            }}>Clone Remote</Button>
        </Box>
        <Box flexGrow={1} paddingTop={1} flexDirection="column" justifyContent="flex-start">
            <Text color="cyan">{store.state.type}</Text>
            {
                store.state.type=="pre-git-init" && <>
                    <Text>-- {store.state.repo_directory}</Text>
                </>
            }
            {
                store.state.type=="ready" && <>
                    <Text>-- {store.state.repo_directory}</Text>
                    <Text>-- {store.state.url_remote}</Text>
                </>
            }
        </Box>
    </Box>
};

withFullScreen(
    <MouseProvider>
        <App />
    </MouseProvider>,
    {exitOnCtrlC: false,}
).start()
