import type { SingleColumn } from '@/data/scenes';

interface HoverColumnsSceneProps {
  items: SingleColumn[];
}

/** 레퍼런스 singles-section: 4열 고정, :hover 시 아래→위로 clip-path 이미지 리빌 */
export const HoverColumnsScene = ({ items }: HoverColumnsSceneProps) => {
  return (
    <section className="arte-scene bg-black" style={{ height: '120vh' }}>
      <div className="arte-stage">
        <div className="arte-singles">
          {items.map((item, index) => {
            const open = () => {
              if (item.link) window.open(item.link, '_blank', 'noopener,noreferrer');
            };
            return (
              <div
                key={`${item.name}-${index}`}
                className="arte-singles__col"
                data-link={item.link ? 'true' : 'false'}
                role={item.link ? 'link' : undefined}
                tabIndex={item.link ? 0 : undefined}
                onClick={open}
                onKeyDown={(event) => {
                  if (!item.link) return;
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    open();
                  }
                }}
              >
                <div className="arte-singles__bg">
                  <img src={item.image} alt="" />
                </div>
                <div className="arte-singles__meta">
                  <h3>{item.name}</h3>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
