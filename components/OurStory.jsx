export default function OurStory({ lang }) {
  const ar = lang === 'ar'

  return (
    <section
      id="notre-histoire"
      className="aurena-story"
      dir={ar ? 'rtl' : 'ltr'}
      lang={ar ? 'ary' : 'fr'}
    >

      <div className="aurena-story-inner">

        <div className="aurena-story-heading">

          <span className="aurena-story-eyebrow">
            AURENA COSMETICS
          </span>

          <h2 className="font-display">
            {ar ? 'قصتنا' : 'Notre histoire'}
          </h2>

          <div className="aurena-story-divider">
            <span />
            <b>✦</b>
            <span />
          </div>

        </div>

        <div className="aurena-story-logo">
          <img
            src="/images/logo.webp"
            alt="Aurena Cosmetics"
            loading="lazy"
            decoding="async"
          />
        </div>

        <h3 className="aurena-story-title font-display">
          {ar
            ? 'AURENA .. بدات من حب'
            : "AURENA, une histoire d’amour avant tout."}
        </h3>

        <div className="aurena-story-text">

          {ar ? (
            <>
              <p>
                أورينا ما بداتش كـ مشروع، بدات كـ حب.
              </p>

              <p>
                حب للطبيعة، للورد، ولـ زيت أركان اللي كبرنا معاه.
              </p>

              <p>
                كنت ديما كنقلب على منتوجات طبيعية، بلا مواد كتضر البشرة، منتوجات اللي نخلي بيها بشرتي نقية ومرتاحة، ومالقيتش داكشي اللي بغيت.
              </p>

              <p>
                من تم جات الفكرة: علاش ما نصاوبش أنا منتوجاتي براسي؟ منتوجات 100% طبيعية، من الورد ومن أركان، مصاوبة بحب، وبعناية.
              </p>

              <p>
                وسميتها <strong>AURENA.</strong>
              </p>

              <div className="aurena-name-origin">

                <div>
                  <span className="font-display">Aur</span>
                  <p>
                    من الذهب، حيت كل بنت ذهب، وبشرتها تستاهل غير الذهب.
                  </p>
                </div>

                <div>
                  <span className="font-display">Rena</span>
                  <p>
                    من الورد، من الرقة والجمال.
                  </p>
                </div>

              </div>

              <p>
                أورينا هي رسالتي ليك: تهلاي فراسك، حبي راسك، وخلي بشرتك تعكس النور اللي فيك.
              </p>

            </>
          ) : (
            <>
              <p>
                AURENA n’est pas née d’une ambition commerciale.
                Elle est née d’une passion.
              </p>

              <p>
                Une passion pour la nature, pour la délicatesse
                de la rose et pour cette précieuse huile d’argan
                qui accompagne nos traditions depuis toujours.
              </p>

              <p>
                J’ai longtemps recherché des soins naturels
                qui respectent ma peau, préservent son équilibre
                et lui redonnent son éclat. Sans jamais trouver
                exactement ce que je désirais.
              </p>

              <p>
                Alors, une idée est devenue une évidence :
                créer moi-même les soins dont je rêvais.
                Des créations inspirées de la nature,
                élaborées avec amour, patience et délicatesse.
              </p>

              <p>
                C’est ainsi qu’est née <strong>AURENA.</strong>
              </p>

              <div className="aurena-name-origin">

                <div>
                  <span className="font-display">Aur</span>
                  <p>
                    Pour l’or, symbole de la valeur précieuse
                    que porte chaque femme en elle.
                  </p>
                </div>

                <div>
                  <span className="font-display">Rena</span>
                  <p>
                    Inspiré de la rose, de sa douceur,
                    de sa délicatesse et de sa beauté.
                  </p>
                </div>

              </div>

              <p>
                Bien plus qu’une marque de cosmétiques,
                AURENA est un message : prenez soin de vous,
                aimez-vous et laissez votre peau révéler
                la lumière qui vous habite.
              </p>

            </>
          )}

        </div>

        <div className="aurena-story-signature">

          <span className="aurena-story-quote">“</span>

          <p>
            {ar
              ? 'أورينا تولدات من حب الطبيعة. من الورد وزيت أركان، خلقنا منتوجات 100% طبيعية، باش كل بنت تحس براسها ذهب.'
              : "Née de la nature, inspirée par la rose et l’argan, AURENA célèbre la beauté précieuse de chaque femme."}
          </p>

          <strong className="font-display">
            {ar
              ? 'حيت نتي هي الذهب.'
              : "Parce que l’or, c’est vous."}
          </strong>

        </div>

        <div className="aurena-story-divider">
          <span />
          <b>✦</b>
          <span />
        </div>

        <p className="aurena-story-end">
          AURENA COSMETICS
        </p>

      </div>

    </section>
  )
}