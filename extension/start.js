window.PAINTX = true;
// Resolve every face before miniPaint creates any font metrics or text editors.
window.localFonts = Promise.all(['Sans', 'Serif', 'Mono'].flatMap(family =>
	['Regular', 'Bold', 'Italic', 'BoldItalic'].map(async variant => {
		const name = 'Liberation' + family;
		const face = new FontFace(name, 'url(fonts/' + name + '-' + variant + '.ttf)', {
			weight: variant.includes('Bold') ? '700' : '400',
			style: variant.includes('Italic') ? 'italic' : 'normal',
		});
		document.fonts.add(await face.load());
	})
)).then(() => true, () => false);
