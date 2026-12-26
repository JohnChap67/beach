# RESORT MUSE 3D — 실행 프로젝트

이 프로젝트는 Three.js 기반의 웹 3D 캐릭터 뷰어/컨트롤 스튜디오입니다. **실제 고품질 인체 모델을 임의의 도형으로 대체하지 않습니다.** 캐릭터 GLB 에셋은 제공되지 않았으며, 사용자가 모델을 선택해 로드하는 방식입니다.

## 실행 방법
1. ZIP 압축을 풉니다.
2. `index.html`을 직접 열기보다는 로컬 HTTP 서버로 실행합니다 (ES module/CORS 제한 때문).
3. Python이 설치된 경우 프로젝트 폴더에서:
   ```bash
   python -m http.server 8000
   ```
4. 브라우저에서 `http://localhost:8000`을 엽니다.
5. **GLB / GLTF 모델 불러오기**를 눌러 모델을 선택합니다.

Three.js와 OrbitControls/GLTFLoader는 jsDelivr CDN에서 로드됩니다. 인터넷 연결이 필요합니다.

## 필요한 모델 파일 형식
권장: `models/character.glb` (glTF 2.0 binary)
- 완성된 텍스처가 포함된 GLB가 가장 간단합니다.
- 캐릭터는 고품질 인체 메시, PBR 텍스처, 스켈레톤(예: humanoid rig), 스킨 웨이트를 포함해야 합니다.
- 애니메이션이 필요하면 GLB 내부에 glTF animation clips를 포함하세요.
- 의상 색상 변경 기능은 의상 mesh/material 이름에 `bikini`, `swim`, `outfit`, `cloth`, `clothing`, `beachwear`, `garment` 중 하나가 포함되면 해당 재질의 base color를 변경합니다.
- 파일 선택은 브라우저에서만 처리되며 서버로 업로드하지 않습니다.

## 모델 추가(고정 경로 옵션)
현재 UI에서 파일 선택을 통해 모델을 불러옵니다. 고정된 프로젝트 에셋으로 사용할 경우 `models/character.glb`에 파일을 넣고 `script.js` 마지막의 상태 설정 대신 다음 줄을 호출하도록 수정하면 됩니다:
```js
loadGltf('./models/character.glb');
```
`loadGltf`는 현재 함수로 정의되어 있습니다. 이 줄을 `setStatus(...)` 호출 근처에 추가하세요.

## 애니메이션 클립 명명 예시
GLB clip names:
- `idle` / `stand` — idle
- `wave` / `greet` — wave
- `walk` — walk
- `runway` — runway walk (fallback: walk)

360° turn은 모델 루트 회전으로 작동합니다. 나머지 동작은 실제 rig animation clip이 있어야 작동합니다. 버튼은 필요한 클립이 없으면 상태 메시지로 알려줍니다.

## 구조
- `index.html` — 화면 구조와 컨트롤
- `style.css` — 데스크톱/모바일 UI
- `script.js` — Three.js scene, lighting, camera, model loading, animation mixer, outfit tint
- `models/` — 사용자 캐릭터 GLB 보관
- `textures/` — 추가 텍스처 보관
- `animations/` — 원본 애니메이션 파일 보관용

## 현재 구현 / 에셋 의존 기능
작동 구현: orbit camera, zoom/pan, view presets, model upload/load, quality slider, outfit color material tint, GLB clip discovery/playback, stop, root 360 turn, responsive UI, resort-inspired scene.
에셋 의존: 얼굴/머리카락 디테일, 손가락 리깅, 표정 blendshapes, 헤어 물리, 걷기/손 흔들기 등 자연스러운 포즈 애니메이션. 이들은 캐릭터 GLB에 메시/리그/클립이 포함되어야 실제로 동작합니다.
