import { CheerioAPI, Element } from "cheerio";
import { Diagnostic, DiagnosticSeverity, Position, Range } from "vscode";
import { Configuration, isElement } from "./util";
import { by639_1, by639_2B, by639_2T } from "iso-language-codes";

export const GuidelineList = [
  CheckHTMLTags,
  CheckLangRecognize,
  CheckImageTags,
  CheckImageAnchorTags,
  CheckATags,
  CheckAnchorText,
  CheckHeading,
  CheckTitleTags,
  CheckTitleText,
  CheckTableTags,
  CheckOneH1Tag,
  CheckHeadingOrder,
  CheckVideoAndAudioTags,
  CheckButtons,
  CheckInputButtons,
  CheckInput,
  CheckMultipleInputLabels,
  CheckInputAlt,
  CheckLabel,
  CheckID,
  CheckOnMouseOver,
  CheckOnMouseDown,
  CheckOnMouseLeave,
  CheckOnMouseOut,
  CheckSelectTag,
  CheckSelectTagLabels,
  CheckFormTags,
  CheckTextAreaTags,
  CheckTextAreaTagLabels,
  CheckMarqueeTags,
  CheckForMetaTimeout,
  CheckForAcronym,
  CheckForApplet,
  CheckForBasefront,
  CheckForBig,
  CheckForBlink,
  CheckForCenter,
  CheckForDir,
  CheckForEmbed,
  CheckForFont,
  CheckForFrame,
  CheckForFrameset,
  CheckForIsIndex,
  CheckForMenu,
  CheckForNoFrames,
  CheckForPlaintext,
  CheckForS,
  CheckForStrike,
  CheckForTt,
  CheckForU,
  CheckForItalic,
  CheckForBold,
  CheckBrokenAria,
  CheckAriaMenu,
  CheckTableHeaders,
  //WCAG 2.2 rules added for criteria detectable from static HTML
  CheckNonTextAlternatives,
  CheckVideoCaptions,
  CheckListStructure,
  CheckAutocomplete,
  CheckInlineContrast,
  CheckViewportZoom,
  CheckClickHandlerKeyboard,
  CheckInteractiveRoleFocusable,
  CheckBypassBlocks,
  CheckPositiveTabindex,
  CheckLabelInName,
  CheckInlineTargetSize,
  CheckLangOfParts,
  CheckOnFocusContextChange,
  CheckOnInputContextChange,
  CheckPasteBlocked,
  CheckFrameTitle,
  CheckAriaHiddenFocusable,
  CheckInvalidRole,
  CheckInvalidAriaAttribute,
  CheckRequiredAriaAttributes,
  CheckNestedInteractive,
];

function CheckImageTags($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "img" ||
    !Configuration.GetInstance().get()["perceivable"]["textAlternatives"][
      "img element missing alt attribute"
    ]
  )
    return [];
  //Check for an alt attribute on each img. alt="" is valid: it marks the image as decorative.
  if (element.attribs.alt === undefined) {
    const range = GetStartTagPosition(element);
    if (!range) return [];
    return [
      {
        code: "1.1.1",
        message: "Include an alt attribute on every image",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }
  return [];
}

function CheckImageAnchorTags($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "a" ||
    !Configuration.GetInstance().get()["perceivable"]["textAlternatives"][
      "Image used as anchor is missing valid Alt text."
    ]
  )
    return [];
  //Flag a link whose only content is an image without alt text (the image is the link's sole name).
  const imgChild = $(element).find("img").get(0);
  if (imgChild && !HasAccessibleName($, element)) {
    const range = GetStartTagPosition(imgChild);
    if (!range) return [];
    return [
      {
        code: "1.1.1",
        message: "Image used as anchor should have Alt text.",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }
  return [];
}

function CheckHTMLTags($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "html" ||
    !Configuration.GetInstance().get()["understandable"]["readable"]["document language not identified"]
  )
    return [];
  //Check for lang attribute when using html tag
  if (!element.attribs.lang?.trim()) {
    const range = GetStartTagPosition(element);
    if (!range) return [];
    return [
      {
        code: "3.1.1",
        message: "Include a lang attribute to provide the page's language.",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }

  return [];
}

function CheckLangRecognize($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "html" ||
    !Configuration.GetInstance().get()["understandable"]["readable"]["document has invalid language code"]
  )
    return [];
  //Check for lang attribute when using html tag
  if (!element.attribs.lang?.trim()) return [];

  if (!IsValidLang(element.attribs.lang)) {
    const range = GetStartTagPosition(element);
    if (!range) return [];
    return [
      {
        code: "3.1.1",
        message: "Language is not recognized by HTML.",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }
  return [];
}

function CheckATags($: CheerioAPI, element: Element): Diagnostic[] {
  //Check for href attribute when using "a" tag
  if (
    element.name !== "a" ||
    !Configuration.GetInstance().get()["operable"]["navigable"]["Include an href attribute to make text a hyperlink"]
  )
    return [];
  if (!element.attribs.href) {
    const range = GetStartTagPosition(element);
    if (!range) return [];
    return [
      {
        code: "2.1.1",
        message: "Include an href attribute to make text a hyperlink.",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }
  return [];
}

function CheckAnchorText($: CheerioAPI, element: Element): Diagnostic[] {
  //Check for href attribute when using "a" tag
  if (element.name !== "a" || !Configuration.GetInstance().get()["operable"]["navigable"]["Anchor contains no text."])
    return [];

  if (!HasAccessibleName($, element)) {
    const range = GetStartTagPosition(element);
    if (!range) return [];
    return [
      {
        code: "2.4.4",
        message: "Anchor tags should have associated text.",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }
  return [];
}

function CheckTitleTags($: CheerioAPI, element: Element): Diagnostic[] {
  //Check for title tag when using head tag
  if (
    element.name !== "head" ||
    !Configuration.GetInstance().get()["operable"]["navigable"]["Document missing title element"]
  )
    return [];
  let containsTitle = 0;
  const range = GetStartTagPosition(element);
  if (!range) return [];
  const children = $(element).children();
  for (let child of children) {
    if (child.name === "title") {
      containsTitle = 1;
    }
  }
  if (containsTitle === 0) {
    return [
      {
        code: "2.4.2",
        message: "Include a title for each page.",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }

  return [];
}

function CheckTitleText($: CheerioAPI, element: Element): Diagnostic[] {
  if (element.name !== "title" || !Configuration.GetInstance().get()["operable"]["navigable"]["title element is empty"])
    return [];
  //An SVG <title> labels the graphic (covered by 1.1.1), not the page.
  if (element.namespace === "http://www.w3.org/2000/svg") return [];

  if (!HasTextContent($, element)) {
    const range = GetStartTagPosition(element);
    if (!range) return [];
    return [
      {
        code: "2.4.2",
        message: "Titles should have associated text.",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }
  return [];
}

function CheckHeading($: CheerioAPI, element: Element): Diagnostic[] {
  if (!HeadingLevel(element)) return [];
    if (!HasAccessibleName($, element)) {
      const range = GetStartTagPosition(element);
      if (!range) return [];
      return [
        {
          code: "2.4.6",
          message: "Heading tags should have associated text or image.",
          range: range,
          severity: DiagnosticSeverity.Error,
          source: "Accessibility Checker",
        },
      ];
    }
    return [];
}

function CheckTableTags($: CheerioAPI, element: Element): Diagnostic[] {
  //Check for captions for table
  if (
    element.name !== "table" ||
    !Configuration.GetInstance().get()["perceivable"]["adaptable"]["Include a caption for each table."]
  )
    return [];
  let containsCaption = 0;
  const range = GetStartTagPosition(element);
  if (!range) return [];
  const children = $(element).children();
  for (let child of children) {
    if (child.name === "caption") {
      containsCaption = 1;
    }
  }
  if (containsCaption === 0) {
    return [
      {
        code: "1.3.1",
        message: "Include a caption for each table.",
        range: range,
        severity: DiagnosticSeverity.Warning, //Advisory (H39); layout tables need no caption
        source: "Accessibility Checker",
      },
    ];
  }
  return [];
}

function CheckOneH1Tag($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "h1" ||
    !Configuration.GetInstance().get()["operable"]["navigable"]["There should only be one <h1> per page"]
  )
    return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  if ($("h1").length > 1) {
    return [
      {
        code: "", //Best practice; not required by any WCAG 2.2 success criterion
        message: "There should only be one <h1> per page. Consider using <h2>-<h4> instead.",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }
  return [];
}

function CheckHeadingOrder($: CheerioAPI, element: Element): Diagnostic[] {
  if (!HeadingLevel(element)) return [];
  //Flag a heading that skips levels relative to the heading before it in document order (e.g. <h2> followed by <h4>).
  const level = HeadingLevel(element);
  const headings = $("h1, h2, h3, h4, h5, h6").toArray();
  const index = headings.indexOf(element);
  if (index <= 0) return [];
  const previousLevel = HeadingLevel(headings[index - 1]);
  if (level <= previousLevel + 1) return [];

  const navigable = Configuration.GetInstance().get()["operable"]["navigable"] as Record<string, boolean>;
  if (!navigable[`Header nesting - header following h${previousLevel} is incorrect.`]) return [];

  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "1.3.1",
      message: `Heading level skipped: <h${level}> follows <h${previousLevel}>. Use <h${previousLevel + 1}> or restructure the outline.`,
      range: range,
      severity: DiagnosticSeverity.Warning, //Advisory (G141); skipped levels are not a WCAG failure on their own
      source: "Accessibility Checker",
    },
  ];
}

//TODO: Controls only necessary if autoplay is enabled
function CheckVideoAndAudioTags($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    (element.name !== "video" && element.name !== "audio") ||
    !Configuration.GetInstance().get()["perceivable"]["distinguishable"][
      "Video and audio tags should have control attribute for pausing and volume"
    ]
  )
    return [];
  if (element.attribs.controls === undefined) {
    const range = GetStartTagPosition(element);
    if (!range) return [];
    return [
      {
        code: "1.4.2",
        message: "Video and audio tags should have control attribute for pausing and volume",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }
  return [];
}

function CheckButtons($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "button" ||
    !Configuration.GetInstance().get()["perceivable"]["adaptable"]["Empty Button"]
  )
    return [];
  if (!HasAccessibleName($, element)) {
    const range = GetStartTagPosition(element);
    if (!range) return [];
    return [
      {
        code: "4.1.2",
        message: "Place text content within the <button> element.",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }
  return [];
}

function CheckInputButtons($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "input" ||
    !Configuration.GetInstance().get()["perceivable"]["adaptable"]["Empty Button"]
  )
    return [];
  
  //submit/reset get a browser-supplied default label ("Submit"/"Reset") unless value is explicitly empty;
  //type="button" has no default label at all.
  const type = element.attribs.type?.toLowerCase();
  const value = element.attribs.value;
  const missingName =
    (type === "button" && !value?.trim()) ||
    ((type === "submit" || type === "reset") && value !== undefined && !value.trim());
  if (missingName && !HasAriaName($, element)) {
    const range = GetStartTagPosition(element);
    if (!range) return [];
    return [
      {
        code: "4.1.2",
        message: "Give input element a value attribute.",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }
  return [];
}

//TODO: Add settings for multiple labels. Currently only have settings for missing labels
function CheckInput($: CheerioAPI, element: Element): Diagnostic[] {
  if (element.name !== "input") return [];
  const type = InputType(element);

  if (type === "text" || type === "password" || type === "radio" || type === "checkbox" || type === "file") {
    if (CountAssociatedLabels($, element) === 0 && !HasAriaName($, element)) {
      const range = GetStartTagPosition(element);
      if (
        !range ||
        (type === "text" &&
          !Configuration.GetInstance().get()["perceivable"]["adaptable"][
            "input element, type of 'text', missing an associated label."
          ]) ||
        (type === "password" &&
          !Configuration.GetInstance().get()["perceivable"]["adaptable"][
            "input element, type of 'password', missing an associated label."
          ]) ||
        (type === "radio" &&
          !Configuration.GetInstance().get()["perceivable"]["adaptable"][
            "input element, type of 'radio', missing an associated label."
          ]) ||
        (type === "checkbox" &&
          !Configuration.GetInstance().get()["perceivable"]["adaptable"][
            "input element, type of 'checkbox', missing an associated label."
          ]) ||
        (type === "file" &&
          !Configuration.GetInstance().get()["perceivable"]["adaptable"][
            "input element, type of 'file', missing an associated label."
          ])
      )
        return [];
      return [
        {
          code: "1.3.1",
          message:
            'Always use the <label> tag to define labels for <input type="text">, <input type="checkbox">, <input type="radio">, <input type="file">, and <input type="password">.',
          range: range,
          severity: DiagnosticSeverity.Error,
          source: "Accessibility Checker",
        },
      ];
    }
  }
  return [];
}

function CheckMultipleInputLabels($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "input" ||
    !Configuration.GetInstance().get()["understandable"]["inputAssistance"][
      "input element has more than one associated label"
    ]
  )
    return [];
  const type = InputType(element);
  if (type === "text" || type === "password" || type === "radio" || type === "checkbox" || type === "file") {
    if (CountAssociatedLabels($, element) > 1) {
      const range = GetStartTagPosition(element);
      if (!range) return [];
      return [
        {
          code: "3.3.2",
          message: "Input elements should only have one associated label.",
          range: range,
          severity: DiagnosticSeverity.Warning, //Best practice: multiple labels are valid and get concatenated
          source: "Accessibility Checker",
        },
      ];
    }
  }
  return [];
}

function CheckInputAlt($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "input" ||
    !element.attribs.type ||
    element.attribs.type === "image" ||
    !Configuration.GetInstance().get()["perceivable"]["textAlternatives"]["input element has alt attribute"]
  )
    return [];
  const range = GetStartTagPosition(element);
  if (element.attribs.alt) {
    if (!range) return [];
    return [
      {
        code: "", //HTML validity issue; not required by any WCAG 2.2 success criterion
        message: "Input elements should not an alt attribute unless it is of type 'image'.",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }

  return [];
}

//TODO: Remove extra configuration properties for 'no text' in each of the input types
function CheckLabel($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "label" ||
    !Configuration.GetInstance().get()["understandable"]["inputAssistance"]["label text is empty"]
  )
    return [];
  if (!HasTextContent($, element)) {
    const range = GetStartTagPosition(element);
    if (!range) return [];
    return [
      {
        code: "3.3.2",
        message: "Labels should have associated text.",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }
  return [];
}

function CheckID($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    !element.attribs ||
    !element.attribs.id ||
    !Configuration.GetInstance().get()["robust"]["compatible"]["id attribute is not unique"]
  )
    return [];

  if ((GetDocumentIndex($).idCounts.get(element.attribs.id) ?? 0) > 1) {
    const range = GetStartTagPosition(element);
    if (!range) return [];
    return [
      {
        code: "4.1.2", //4.1.1 Parsing was removed in WCAG 2.2; duplicate IDs break name/label references
        message: "IDs must be unique",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }
  return [];
}

function CheckOnMouseLeave($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    !element.attribs ||
    !element.attribs.onmouseleave ||
    !Configuration.GetInstance().get()["operable"]["keyboardAccessible"][
      "script not keyboard accessible - onmouse missing onblur"
    ]
  )
    return [];

  if (!element.attribs.onblur) {
    const range = GetStartTagPosition(element);
    if (!range) return [];
    return [
      {
        code: "2.1.1",
        message: "onmouseleave is missing onblur attribute",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }

  return [];
}

function CheckOnMouseOut($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    !element.attribs ||
    !element.attribs.onmouseout ||
    !Configuration.GetInstance().get()["operable"]["keyboardAccessible"][
      "script not keyboard accessible - onmouse missing onblur"
    ]
  )
    return [];

  if (!element.attribs.onblur) {
    const range = GetStartTagPosition(element);
    if (!range) return [];
    return [
      {
        code: "2.1.1",
        message: "onmouseout is missing onblur attribute",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }

  return [];
}

function CheckOnMouseOver($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    !element.attribs ||
    !element.attribs.onmouseover ||
    !Configuration.GetInstance().get()["operable"]["keyboardAccessible"][
      "onmouseover event handler missing onfocus event handler"
    ]
  )
    return [];

  if (!element.attribs.onfocus) {
    const range = GetStartTagPosition(element);
    if (!range) return [];
    return [
      {
        code: "2.1.1",
        message: "onmouseover is missing onfocus attribute",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }
  return [];
}

function CheckOnMouseDown($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    !element.attribs ||
    !element.attribs.onmousedown ||
    !Configuration.GetInstance().get()["operable"]["keyboardAccessible"]["onmousedown event missing onkeydown event"]
  )
    return [];

  if (!element.attribs.onkeydown) {
    const range = GetStartTagPosition(element);
    if (!range) return [];
    return [
      {
        code: "2.1.1",
        message: "onmousedown is missing onkeydown attribute",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }

  return [];
}

function CheckSelectTag($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "select" ||
    !Configuration.GetInstance().get()["perceivable"]["adaptable"]["select element missing an associated label."]
  )
    return [];

  if (CountAssociatedLabels($, element) === 0 && !HasAriaName($, element)) {
    const range = GetStartTagPosition(element);
    if (!range) return [];
    return [
      {
        code: "1.3.1",
        message: "Select elements should have an associated label.",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }
  return [];
}

function CheckSelectTagLabels($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "select" ||
    !Configuration.GetInstance().get()["perceivable"]["adaptable"][
      "Select elements should only have one associated label"
    ]
  )
    return [];

  if (CountAssociatedLabels($, element) > 1) {
    const range = GetStartTagPosition(element);
    if (!range) return [];
    return [
      {
        code: "3.3.2",
        message: "Select elements should only have one associated label.",
        range: range,
        severity: DiagnosticSeverity.Warning, //Best practice: multiple labels are valid and get concatenated
        source: "Accessibility Checker",
      },
    ];
  }
  return [];
}

function CheckFormTags($: CheerioAPI, element: Element): Diagnostic[] {
  //Check for fieldset within form
  if (element.name !== "form") return [];
  let containsFieldset = 0;
  let containsLegend = 0;
  let radioCount = 0;
  const range = GetStartTagPosition(element);
  if (!range) return [];
  const children = $(element).children();
  for (let child of children) {
    if (child.name === "fieldset") {
      containsFieldset++;
      const fieldChildren = $(child).children();
      for(let newChild of fieldChildren) {
        if(newChild.name === 'legend') containsLegend++;
      }
    } else if(child.name === 'legend') containsLegend++;
    else if(child.name === 'p'){
      const pChildren = $(child).children();
      for(let pChild of pChildren){
        if(pChild.name === "input" && pChild.attribs.type === "radio"){
          radioCount += 1;
        }
      }
    }
  }
  if(containsFieldset === 0 && radioCount > 1){
    return [
      {
        code: "1.3.1",
        message: "Forms with multiple radio buttons shoud use fieldset and legend to group them.",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }
  else if(containsFieldset === 1 && containsLegend === 0){
    return [
      {
        code: "1.3.1",
        message: "Forms with fieldset should have a legend",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }
  else if(containsFieldset == 0 && containsLegend == 1){
    return [
      {
        code: "1.3.1",
        message: "The legend tag should only be used with a fieldset element",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }

  return [];
}

function CheckTextAreaTags($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "textarea" ||
    !Configuration.GetInstance().get()["perceivable"]["adaptable"]["textarea element missing an associated label."]
  )
    return [];

  if (CountAssociatedLabels($, element) === 0 && !HasAriaName($, element)) {
    const range = GetStartTagPosition(element);
    if (!range) return [];
    return [
      {
        code: "1.3.1",
        message: "Textarea tags should have an associated label",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }
  return [];
}

function CheckTextAreaTagLabels($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "textarea" ||
    !Configuration.GetInstance().get()["perceivable"]["adaptable"][
      "Textarea elements should only have one associated label"
    ]
  )
    return [];

  if (CountAssociatedLabels($, element) > 1) {
    const range = GetStartTagPosition(element);
    if (!range) return [];
    return [
      {
        code: "3.3.2",
        message: "Textarea elements should only have one associated label.",
        range: range,
        severity: DiagnosticSeverity.Warning, //Best practice: multiple labels are valid and get concatenated
        source: "Accessibility Checker",
      },
    ];
  }

  return [];
}

function CheckMarqueeTags($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "marquee" ||
    !Configuration.GetInstance().get()["operable"]["enoughTime"]["Marquee element used"]
  )
    return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "2.2.2",
      message: "The <marquee> tag is depreciated, use CSS animation or transform properties instead.",
      range: range,
      severity: DiagnosticSeverity.Error,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckForMetaTimeout($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "meta" ||
    !Configuration.GetInstance().get()["operable"]["enoughTime"]["Meta refresh with a time-out is used"]
  )
    return [];
  if (element.attribs["http-equiv"]?.toLowerCase() !== "refresh") return [];
  //content="0; url=..." is an immediate redirect and is allowed; only a delayed refresh/redirect is a timing issue.
  const delay = parseFloat(element.attribs.content ?? "");
  if (!isNaN(delay) && delay > 0) {
    const range = GetStartTagPosition(element);
    if (!range) return [];
    return [
      {
        code: "2.2.1",
        message: "Using a meta refresh with a timeout is not considered in line with best accessibility practices.",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }

  return [];
}

function CheckForAcronym($: CheerioAPI, element: Element): Diagnostic[] {
  if (element.name !== "acronym") return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "",
      message: "<acronym> tag is depreciated, use <abbr> tag instead.",
      range: range,
      severity: DiagnosticSeverity.Error,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckForApplet($: CheerioAPI, element: Element): Diagnostic[] {
  if (element.name !== "applet") return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "",
      message: "<applet> tag is depreciated, use <object> tag instead.",
      range: range,
      severity: DiagnosticSeverity.Error,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckForBasefront($: CheerioAPI, element: Element): Diagnostic[] {
  if (element.name !== "basefont") return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "",
      message: "<basefont> tag is depreciated, use CSS styles instead.",
      range: range,
      severity: DiagnosticSeverity.Error,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckForBig($: CheerioAPI, element: Element): Diagnostic[] {
  if (element.name !== "big") return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "",
      message: "<big> tag is depreciated, use CSS Styles instead.",
      range: range,
      severity: DiagnosticSeverity.Error,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckForBlink($: CheerioAPI, element: Element): Diagnostic[] {
  if (element.name !== "blink") return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "2.2.2",
      message: "<blink> tag is depreciated, consider using CSS Animation instead.",
      range: range,
      severity: DiagnosticSeverity.Error,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckForCenter($: CheerioAPI, element: Element): Diagnostic[] {
  if (element.name !== "center") return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "",
      message: "<center> tag is depreciated, use CSS text-align property instead.",
      range: range,
      severity: DiagnosticSeverity.Error,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckForDir($: CheerioAPI, element: Element): Diagnostic[] {
  if (element.name !== "dir") return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "",
      message: "<dir> tag is depreciated, use <ul> tag or CSS list-style property instead.",
      range: range,
      severity: DiagnosticSeverity.Error,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckForEmbed($: CheerioAPI, element: Element): Diagnostic[] {
  if (element.name !== "embed") return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "",
      message: "<embed> tag is depreciated, use <object> tag instead.",
      range: range,
      severity: DiagnosticSeverity.Error,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckForFont($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "font" ||
    !Configuration.GetInstance().get()["perceivable"]["distinguishable"]["font used."]
  )
    return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "", //Obsolete HTML; not required by any WCAG 2.2 success criterion
      message: "<font> tag is depreciated, use CSS styles instead.",
      range: range,
      severity: DiagnosticSeverity.Error,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckForFrame($: CheerioAPI, element: Element): Diagnostic[] {
  if (element.name !== "frame") return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "",
      message: "<frame> tag is depreciated, use <iframe> tag instead.",
      range: range,
      severity: DiagnosticSeverity.Error,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckForFrameset($: CheerioAPI, element: Element): Diagnostic[] {
  if (element.name !== "frameset") return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "",
      message: "<frameset> tag is depreciated.",
      range: range,
      severity: DiagnosticSeverity.Error,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckForIsIndex($: CheerioAPI, element: Element): Diagnostic[] {
  if (element.name !== "isindex") return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "",
      message: "<isindex> tag is depreciated, use <form> tag instead",
      range: range,
      severity: DiagnosticSeverity.Error,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckForNoFrames($: CheerioAPI, element: Element): Diagnostic[] {
  if (element.name !== "noframes") return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "",
      message: "<noframes> tag is depreciated.",
      range: range,
      severity: DiagnosticSeverity.Error,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckForMenu($: CheerioAPI, element: Element): Diagnostic[] {
  if (element.name !== "menu") return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "",
      message: "<menu> tag is depreciated, use <ul> tag instead.",
      range: range,
      severity: DiagnosticSeverity.Error,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckForPlaintext($: CheerioAPI, element: Element): Diagnostic[] {
  if (element.name !== "plaintext") return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "",
      message: "<plaintext> tag is depreciated, use <pre> tag instead.",
      range: range,
      severity: DiagnosticSeverity.Error,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckForS($: CheerioAPI, element: Element): Diagnostic[] {
  if (element.name !== "s") return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "",
      message: "<s> tag is depreciated, use CSS text-decoration instead.",
      range: range,
      severity: DiagnosticSeverity.Error,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckForStrike($: CheerioAPI, element: Element): Diagnostic[] {
  if (element.name !== "strike") return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "",
      message: "<strike> tag is depreciated, use <del> tag instead.",
      range: range,
      severity: DiagnosticSeverity.Error,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckForTt($: CheerioAPI, element: Element): Diagnostic[] {
  if (element.name !== "tt") return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "",
      message: "<tt> tag is depreciated.",
      range: range,
      severity: DiagnosticSeverity.Error,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckForU($: CheerioAPI, element: Element): Diagnostic[] {
  if (element.name !== "u") return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "",
      message: "<u> tag is depreciated, use CSS text-decoration property instead.",
      range: range,
      severity: DiagnosticSeverity.Error,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckForItalic($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "i" ||
    !Configuration.GetInstance().get()["perceivable"]["distinguishable"]["i (italic) element used"]
  )
    return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "",
      message: "Consider using the <em> tag instead of <i>, as it provides information for screen readers.",
      range: range,
      severity: DiagnosticSeverity.Warning,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckForBold($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "b" ||
    !Configuration.GetInstance().get()["perceivable"]["distinguishable"]["b (bold) element used"]
  )
    return [];
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [
    {
      code: "",
      message: "Consider using the <strong> tag instead of <b>, as it provides information for screen readers.",
      range: range,
      severity: DiagnosticSeverity.Warning,
      source: "Accessibility Checker",
    },
  ];

  return [];
}

function CheckBrokenAria($: CheerioAPI, element: Element): Diagnostic[] {
  if (!element.attribs) return [];
  //Both attributes take a space-separated list of IDs; every referenced ID must exist.
  const { idCounts } = GetDocumentIndex($);
  const errors: Diagnostic[] = [];
  for (const attribute of ["aria-labelledby", "aria-describedby"]) {
    const value = element.attribs[attribute];
    if (value === undefined) continue;
    const missing = value.split(/\s+/).filter((id) => id && !idCounts.has(id));
    if (missing.length > 0 || !value.trim()) {
      const range = GetStartTagPosition(element);
      if (!range) return [];
      errors.push({
        code: "4.1.2",
        message: `Broken ARIA reference: ${attribute} points to ${
          missing.length ? missing.map((id) => `"${id}"`).join(", ") : "nothing"
        }, which does not match any id on the document.`,
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      });
    }
  }
  return errors;
}

//As of right now only works if the menuitem element is a child or grandchild of menu element
function CheckAriaMenu($: CheerioAPI, element: Element): Diagnostic[] {
  //Check for broken aria menu
  if(!element.attribs)
    return [];
  if(element.attribs.role !== 'menu') return [];
  let containsRole = false;
  const range = GetStartTagPosition(element);
  if (!range) return [];
  const children = $(element).children();
  for (let child of children) {
    if ((child.attribs.role === "menuitem") || (child.attribs.role === 'menuitemcheckbox') || (child.attribs.role === 'menuitemradio')) {
      containsRole = true;
    } else{
      for(let grandchild of $(child).children()){
        if ((grandchild.attribs.role === "menuitem") || (grandchild.attribs.role === 'menuitemcheckbox') || (grandchild.attribs.role === 'menuitemradio')) {
          containsRole = true;
        }
      }
    }
  }
  if (!containsRole) {
    return [
      {
        code: "1.3.1",
        message: "Broken ARIA menu, menu needs to contain element with role = \"menuitem\", \"menuitemcheckbox\", or \"menuitemradio\".",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }

  return [];
}

function CheckTableHeaders($: CheerioAPI, element: Element): Diagnostic[] {
  //Check for text or image within table headers
  if (element.name !== "th")
    return [];
  if (!HasAccessibleName($, element)) {
    const range = GetStartTagPosition(element);
    if (!range) return [];
    return [
      {
        code: "1.3.1",
        message: "Table header tags should have associated text or image with alternative text.",
        range: range,
        severity: DiagnosticSeverity.Error,
        source: "Accessibility Checker",
      },
    ];
  }
  return [];
}

// ------------------------------------------------------------------------------------------------
// WCAG 2.2 rules detectable from static HTML
// ------------------------------------------------------------------------------------------------

//1.1.1 Non-text Content: image buttons, image-map areas, objects and role="img" need a text alternative.
function CheckNonTextAlternatives($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    !Configuration.GetInstance().get()["perceivable"]["textAlternatives"][
      "image button, area, object or role='img' element missing a text alternative."
    ]
  )
    return [];
  const a = element.attribs;
  let message: string | undefined;
  if (element.name === "input" && InputType(element) === "image" && !a.alt?.trim() && !HasAriaName($, element)) {
    message = 'Image buttons (<input type="image">) need alt text describing the action.';
  } else if (element.name === "area" && a.href !== undefined && !a.alt?.trim() && !HasAriaName($, element)) {
    message = "Image map <area> elements with an href need alt text.";
  } else if (element.name === "object" && !HasAccessibleName($, element)) {
    message = "<object> elements need a text alternative (fallback content, aria-label, or title).";
  } else if (
    element.name !== "img" &&
    a.role?.trim().split(/\s+/)[0] === "img" &&
    !HasAriaName($, element) &&
    !(element.name === "svg" && $(element).children("title").text().trim())
  ) {
    message = 'Elements with role="img" need an accessible name (aria-label, aria-labelledby, or an SVG <title>).';
  }
  return message ? MakeDiagnostic(element, "1.1.1", message) : [];
}

//1.2.2 Captions (Prerecorded): heuristic. Captions may be burned into the video, so this is a warning.
function CheckVideoCaptions($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "video" ||
    element.attribs.muted !== undefined || //muted decorative/background video has no audio to caption
    !Configuration.GetInstance().get()["perceivable"]["timeBasedMedia"]["video element missing a captions track."]
  )
    return [];
  const hasCaptions = $(element)
    .children("track")
    .toArray()
    .some((t) => ["captions", "subtitles"].includes((t.attribs.kind ?? "subtitles").toLowerCase()));
  if (hasCaptions) return [];
  return MakeDiagnostic(
    element,
    "1.2.2",
    'Videos with audio need captions. Add <track kind="captions" src="..." srclang="..."> (ignore if captions are burned in).',
    DiagnosticSeverity.Warning
  );
}

//1.3.1 Info and Relationships: list items must be inside their list container.
function CheckListStructure($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    (element.name !== "li" && element.name !== "dt" && element.name !== "dd") ||
    !Configuration.GetInstance().get()["perceivable"]["adaptable"]["list item not contained in a list."]
  )
    return [];
  const parent = element.parent && isElement(element.parent) ? element.parent : undefined;
  if (!parent) return [];
  if (element.name === "li") {
    if (["ul", "ol", "menu"].includes(parent.name) || parent.attribs.role === "list") return [];
    return MakeDiagnostic(element, "1.3.1", "<li> elements must be contained in a <ul>, <ol>, or <menu>.");
  }
  const grandparent = parent.parent && isElement(parent.parent) ? parent.parent : undefined;
  if (parent.name === "dl" || (parent.name === "div" && grandparent?.name === "dl")) return [];
  return MakeDiagnostic(element, "1.3.1", `<${element.name}> elements must be contained in a <dl>.`);
}

//1.3.5 Identify Input Purpose: autocomplete must use valid tokens from the HTML specification.
function CheckAutocomplete($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    !["input", "select", "textarea"].includes(element.name) ||
    element.attribs.autocomplete === undefined ||
    !Configuration.GetInstance().get()["perceivable"]["adaptable"]["autocomplete attribute has an invalid value."]
  )
    return [];
  if (IsValidAutocomplete(element.attribs.autocomplete)) return [];
  return MakeDiagnostic(
    element,
    "1.3.5",
    `autocomplete="${element.attribs.autocomplete}" is not a valid value. Use a token such as "name", "email", "tel", "street-address", or "postal-code".`
  );
}

//1.4.3 Contrast (Minimum): only checkable when both text and background colours are set inline on the element.
function CheckInlineContrast($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    !element.attribs.style ||
    !Configuration.GetInstance().get()["perceivable"]["distinguishable"]["text contrast below minimum (inline styles)."]
  )
    return [];
  const style = ParseStyle(element.attribs.style);
  const foreground = ParseColor(style.get("color"));
  const background = ParseColor(style.get("background-color") ?? style.get("background"));
  if (!foreground || !background) return [];
  const hasOwnText = element.children.some((n) => n.type === "text" && n.data.trim().length > 0);
  if (!hasOwnText) return [];

  const ratio = ContrastRatio(foreground, background);
  const required = IsLargeText(element, style) ? 3 : 4.5;
  if (ratio >= required) return [];
  return MakeDiagnostic(
    element,
    "1.4.3",
    `Text contrast ratio is ${ratio.toFixed(2)}:1; WCAG 2.2 AA requires at least ${required}:1${
      required === 3 ? " for large text" : ""
    }.`
  );
}

//1.4.4 Resize Text: the viewport must not prevent pinch zoom.
function CheckViewportZoom($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "meta" ||
    element.attribs.name?.toLowerCase() !== "viewport" ||
    !Configuration.GetInstance().get()["perceivable"]["distinguishable"]["viewport meta tag disables zooming."]
  )
    return [];
  const settings = new Map<string, string>();
  for (const part of (element.attribs.content ?? "").split(/[,;]/)) {
    const [key, value] = part.split("=").map((s) => s?.trim().toLowerCase());
    if (key) settings.set(key, value ?? "");
  }
  const userScalable = settings.get("user-scalable");
  const maximumScale = parseFloat(settings.get("maximum-scale") ?? "");
  if (userScalable === "no" || userScalable === "0" || (!isNaN(maximumScale) && maximumScale < 2)) {
    return MakeDiagnostic(
      element,
      "1.4.4",
      "Do not disable zooming: remove user-scalable=no and keep maximum-scale at 2 or higher (or omit it)."
    );
  }
  return [];
}

//2.1.1 Keyboard: inline click handlers on elements a keyboard user cannot reach or activate.
function CheckClickHandlerKeyboard($: CheerioAPI, element: Element): Diagnostic[] {
  const a = element.attribs;
  if (
    a.onclick === undefined ||
    ["html", "body", "label", "a"].includes(element.name) || //label forwards clicks; <a> is covered by the href rule
    IsNativelyFocusable(element) ||
    !Configuration.GetInstance().get()["operable"]["keyboardAccessible"][
      "click handler on an element that is not keyboard accessible."
    ]
  )
    return [];
  const focusable = a.tabindex !== undefined;
  const keyHandler = a.onkeydown !== undefined || a.onkeyup !== undefined || a.onkeypress !== undefined;
  if (focusable && keyHandler) return [];
  return MakeDiagnostic(
    element,
    "2.1.1",
    `<${element.name}> has an onclick handler but ${
      focusable ? "no keyboard handler" : "cannot receive keyboard focus"
    }. Use a <button>, or add tabindex="0", a role, and a keydown handler.`
  );
}

//2.1.1 Keyboard: elements given an interactive ARIA role must be focusable.
function CheckInteractiveRoleFocusable($: CheerioAPI, element: Element): Diagnostic[] {
  const role = element.attribs.role?.trim().split(/\s+/)[0];
  if (
    !role ||
    !FOCUSABLE_WIDGET_ROLES.has(role) ||
    element.attribs.tabindex !== undefined ||
    IsNativelyFocusable(element) ||
    element.attribs["aria-disabled"] === "true" ||
    //Composite widgets may manage focus on the container via aria-activedescendant instead of on each item.
    $(element).parents("[aria-activedescendant]").length > 0 ||
    !Configuration.GetInstance().get()["operable"]["keyboardAccessible"][
      "interactive ARIA role on an element that cannot receive focus."
    ]
  )
    return [];
  return MakeDiagnostic(
    element,
    "2.1.1",
    `Elements with role="${role}" must be focusable. Add tabindex="0" (or use the native HTML element).`
  );
}

//2.4.1 Bypass Blocks: heuristic. A page needs landmarks, headings, or a skip link.
function CheckBypassBlocks($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.name !== "body" ||
    !Configuration.GetInstance().get()["operable"]["navigable"]["page has no way to bypass repeated blocks."]
  )
    return [];
  if ($("a[href]").length === 0) return []; //no navigation blocks to bypass
  const hasLandmark =
    $("main, nav, header, footer, aside").length > 0 ||
    $("[role]").toArray().some((e) => LANDMARK_ROLES.has(e.attribs.role.trim().split(/\s+/)[0]));
  const hasHeading = $("h1, h2, h3, h4, h5, h6, [role='heading']").length > 0;
  const hasSkipLink = $("a[href^='#']").toArray().some((e) => e.attribs.href.length > 1);
  if (hasLandmark || hasHeading || hasSkipLink) return [];
  return MakeDiagnostic(
    element,
    "2.4.1",
    "Provide a way to skip repeated content: add a <main> landmark, headings, or a skip link.",
    DiagnosticSeverity.Warning
  );
}

//2.4.3 Focus Order: positive tabindex values override the natural focus order.
function CheckPositiveTabindex($: CheerioAPI, element: Element): Diagnostic[] {
  const value = parseInt(element.attribs.tabindex ?? "", 10);
  if (
    isNaN(value) ||
    value <= 0 ||
    !Configuration.GetInstance().get()["operable"]["navigable"]["tabindex greater than 0 used."]
  )
    return [];
  return MakeDiagnostic(
    element,
    "2.4.3",
    `Avoid tabindex="${value}": positive values override the reading order. Use 0 and reorder the DOM instead.`,
    DiagnosticSeverity.Warning
  );
}

//2.5.3 Label in Name: an aria-label must contain the visible text so speech-input users can say what they see.
function CheckLabelInName($: CheerioAPI, element: Element): Diagnostic[] {
  const label = element.attribs["aria-label"];
  const role = element.attribs.role?.trim().split(/\s+/)[0];
  const namedFromContent =
    element.name === "button" || (element.name === "a" && element.attribs.href !== undefined) ||
    (role !== undefined && NAME_FROM_CONTENT_ROLES.has(role));
  if (
    !label?.trim() ||
    !namedFromContent ||
    !Configuration.GetInstance().get()["operable"]["inputModalities"][
      "accessible name does not contain the visible label."
    ]
  )
    return [];
  const visible = NormalizeText(VisibleText($, element));
  //Skip symbol-only text such as "X" or "→", which the success criterion does not require in the name.
  if (visible.replace(/[^\p{L}\p{N}]/gu, "").length < 2) return [];
  if (NormalizeText(label).includes(visible)) return [];
  return MakeDiagnostic(
    element,
    "2.5.3",
    `aria-label "${label}" does not contain the visible text "${VisibleText($, element).trim()}". Start the label with the visible text.`,
    DiagnosticSeverity.Warning
  );
}

//2.5.8 Target Size (Minimum): only checkable when the size is set inline. Spacing exceptions apply, so warning.
function CheckInlineTargetSize($: CheerioAPI, element: Element): Diagnostic[] {
  const type = element.name === "input" ? InputType(element) : "";
  const isTarget =
    element.name === "button" ||
    ["button", "submit", "reset", "image", "checkbox", "radio"].includes(type) ||
    element.attribs.role?.trim().split(/\s+/)[0] === "button";
  if (
    !isTarget ||
    !Configuration.GetInstance().get()["operable"]["inputModalities"]["target smaller than 24 by 24 CSS pixels (inline styles)."]
  )
    return [];
  const style = ParseStyle(element.attribs.style ?? "");
  const size = (prop: "width" | "height") => {
    const css = /^([\d.]+)px$/.exec(style.get(prop) ?? "");
    if (css) return parseFloat(css[1]);
    const attr = element.attribs[prop];
    return attr && /^\d+$/.test(attr) ? parseFloat(attr) : undefined;
  };
  const width = size("width");
  const height = size("height");
  if ((width === undefined || width >= 24) && (height === undefined || height >= 24)) return [];
  return MakeDiagnostic(
    element,
    "2.5.8",
    `Target is ${width ?? "?"}×${height ?? "?"}px. Make interactive targets at least 24×24 CSS pixels, or space them 24px apart.`,
    DiagnosticSeverity.Warning
  );
}

//3.1.2 Language of Parts: lang attributes on elements inside the page must be valid.
function CheckLangOfParts($: CheerioAPI, element: Element): Diagnostic[] {
  const lang = element.attribs.lang;
  if (
    element.name === "html" ||
    !lang?.trim() || //lang="" is valid: it means "unknown language"
    !Configuration.GetInstance().get()["understandable"]["readable"]["element has invalid language code."]
  )
    return [];
  if (IsValidLang(lang)) return [];
  return MakeDiagnostic(element, "3.1.2", `lang="${lang}" is not a valid language code. Use a BCP 47 tag such as "fr" or "es-MX".`);
}

//3.2.1 On Focus: heuristic. Focusing an element must not submit a form, navigate, or open a window.
function CheckOnFocusContextChange($: CheerioAPI, element: Element): Diagnostic[] {
  const handler = element.attribs.onfocus;
  if (
    !handler ||
    !CONTEXT_CHANGE_PATTERN.test(handler) ||
    !Configuration.GetInstance().get()["understandable"]["predictable"]["onfocus handler changes context."]
  )
    return [];
  return MakeDiagnostic(
    element,
    "3.2.1",
    "Receiving focus must not change context (submit a form, navigate, or open a window).",
    DiagnosticSeverity.Warning
  );
}

//3.2.2 On Input: heuristic. Changing a setting must not automatically submit or navigate without warning.
function CheckOnInputContextChange($: CheerioAPI, element: Element): Diagnostic[] {
  const handler = element.attribs.onchange ?? element.attribs.oninput;
  if (
    !["select", "input", "textarea"].includes(element.name) ||
    !handler ||
    !CONTEXT_CHANGE_PATTERN.test(handler) ||
    !Configuration.GetInstance().get()["understandable"]["predictable"]["onchange handler changes context."]
  )
    return [];
  return MakeDiagnostic(
    element,
    "3.2.2",
    "Changing this control submits a form or navigates. Add a submit button, or warn users before the control.",
    DiagnosticSeverity.Warning
  );
}

//3.3.8 Accessible Authentication (Minimum): blocking paste prevents password managers and copy/paste.
function CheckPasteBlocked($: CheerioAPI, element: Element): Diagnostic[] {
  const handler = element.attribs.onpaste;
  if (
    element.name !== "input" ||
    InputType(element) !== "password" ||
    !handler ||
    !/return\s+false|preventDefault\s*\(/.test(handler) ||
    !Configuration.GetInstance().get()["understandable"]["inputAssistance"]["paste blocked on password field."]
  )
    return [];
  return MakeDiagnostic(element, "3.3.8", "Do not block pasting into password fields; it prevents password managers.");
}

//4.1.2 Name, Role, Value: frames need a title describing their content.
function CheckFrameTitle($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    (element.name !== "iframe" && element.name !== "frame") ||
    element.attribs["aria-hidden"] === "true" ||
    HasAriaName($, element) ||
    !Configuration.GetInstance().get()["robust"]["compatible"]["frame or iframe missing title."]
  )
    return [];
  return MakeDiagnostic(element, "4.1.2", `<${element.name}> elements need a title attribute describing their content.`);
}

//4.1.2 Name, Role, Value: aria-hidden content must not be focusable (focus would land on "nothing").
function CheckAriaHiddenFocusable($: CheerioAPI, element: Element): Diagnostic[] {
  if (
    element.attribs["aria-hidden"] !== "true" ||
    !Configuration.GetInstance().get()["robust"]["compatible"]["aria-hidden element contains focusable content."]
  )
    return [];
  //Content hidden from everyone (hidden attribute or inline display:none) is not focusable, so it is fine.
  const hiddenFromAll = (e: Element) =>
    e.attribs.hidden !== undefined || /display\s*:\s*none|visibility\s*:\s*hidden/i.test(e.attribs.style ?? "");
  if ([element, ...$(element).parents().toArray()].some(hiddenFromAll)) return [];
  const focusable = [element, ...$(element).find("*").toArray()].some((e) => IsTabbable(e) && !hiddenFromAll(e));
  if (!focusable) return [];
  //Warning, not Error: content hidden by a stylesheet (e.g. a closed modal) cannot be detected statically.
  return MakeDiagnostic(
    element,
    "4.1.2",
    'aria-hidden="true" content must not be focusable. Remove aria-hidden, or add tabindex="-1" / disabled to focusable elements. (Ignore if a stylesheet hides this content with display: none.)',
    DiagnosticSeverity.Warning
  );
}

//4.1.2 Name, Role, Value: role must be a valid, non-abstract ARIA role.
function CheckInvalidRole($: CheerioAPI, element: Element): Diagnostic[] {
  const role = element.attribs.role;
  if (
    role === undefined ||
    !Configuration.GetInstance().get()["robust"]["compatible"]["invalid ARIA role."]
  )
    return [];
  const tokens = role.trim().toLowerCase().split(/\s+/).filter(Boolean);
  //A role attribute may list fallbacks; the first valid token is used.
  if (tokens.some((t) => ARIA_ROLES.has(t) || /^(doc|graphics)-[a-z]+$/.test(t))) return [];
  return MakeDiagnostic(element, "4.1.2", `role="${role}" is not a valid ARIA role.`);
}

//4.1.2 Name, Role, Value: aria-* attributes must exist in WAI-ARIA 1.2.
function CheckInvalidAriaAttribute($: CheerioAPI, element: Element): Diagnostic[] {
  if (!Configuration.GetInstance().get()["robust"]["compatible"]["invalid ARIA attribute."]) return [];
  const invalid = Object.keys(element.attribs).filter((name) => name.startsWith("aria-") && !ARIA_ATTRIBUTES.has(name));
  if (invalid.length === 0) return [];
  return MakeDiagnostic(element, "4.1.2", `Unknown ARIA attribute(s): ${invalid.join(", ")}. Check the spelling.`);
}

//4.1.2 Name, Role, Value: custom widgets must expose their state through required ARIA attributes.
function CheckRequiredAriaAttributes($: CheerioAPI, element: Element): Diagnostic[] {
  const role = element.attribs.role?.trim().toLowerCase().split(/\s+/)[0];
  const required = role ? REQUIRED_ARIA_ATTRIBUTES[role] : undefined;
  if (
    !required ||
    element.name === "input" || //native inputs expose their own state
    !Configuration.GetInstance().get()["robust"]["compatible"]["ARIA role missing required attributes."]
  )
    return [];
  const missing = required.filter((attr) => element.attribs[attr] === undefined);
  if (missing.length === 0) return [];
  return MakeDiagnostic(element, "4.1.2", `role="${role}" requires ${missing.join(", ")}.`);
}

//4.1.2 Name, Role, Value: interactive controls must not contain other focusable controls.
function CheckNestedInteractive($: CheerioAPI, element: Element): Diagnostic[] {
  const role = element.attribs.role?.trim().split(/\s+/)[0];
  const interactive =
    element.name === "button" ||
    (element.name === "a" && element.attribs.href !== undefined) ||
    (role !== undefined && ["button", "link", "checkbox", "radio", "switch", "tab", "menuitem", "option"].includes(role));
  if (
    !interactive ||
    !Configuration.GetInstance().get()["robust"]["compatible"]["interactive element nested inside another interactive element."]
  )
    return [];
  const nested = $(element).find("*").toArray().some((e) => IsTabbable(e));
  if (!nested) return [];
  return MakeDiagnostic(
    element,
    "4.1.2",
    `Interactive <${element.name}> contains another focusable element. Screen readers announce only one; move the inner control out.`
  );
}

function MakeDiagnostic(
  element: Element,
  code: string,
  message: string,
  severity: DiagnosticSeverity = DiagnosticSeverity.Error
): Diagnostic[] {
  const range = GetStartTagPosition(element);
  if (!range) return [];
  return [{ code, message, range, severity, source: "Accessibility Checker" }];
}

function GetStartTagPosition(element: Element): Range | undefined {
  const location = element.sourceCodeLocation;
  if (!location || !location.startTag) {
    console.log("No tag location");
    return undefined;
  }
  return new Range(
    new Position(location.startTag.startLine - 1, location.startTag.startCol - 1),
    new Position(location.startTag.endLine - 1, location.startTag.endCol - 1)
  );
}

/** Returns 1-6 for h1-h6, or 0 if the element is not a heading. */
function HeadingLevel(element: Element): number {
  const match = /^h([1-6])$/.exec(element.name);
  return match ? Number(match[1]) : 0;
}

/** The effective type of an <input>; a missing or unknown type behaves as "text". */
function InputType(element: Element): string {
  return (element.attribs.type ?? "text").trim().toLowerCase() || "text";
}

type DocumentIndex = { idCounts: Map<string, number>; labelForCounts: Map<string, number> };
const documentIndexCache = new WeakMap<CheerioAPI, DocumentIndex>();

/** Builds (once per parsed document) lookups of id occurrences and label[for] targets, so checks avoid O(n²) scans. */
function GetDocumentIndex($: CheerioAPI): DocumentIndex {
  let index = documentIndexCache.get($);
  if (!index) {
    const idCounts = new Map<string, number>();
    const labelForCounts = new Map<string, number>();
    $("[id]").each((i, e) => {
      idCounts.set(e.attribs.id, (idCounts.get(e.attribs.id) ?? 0) + 1);
    });
    $("label[for]").each((i, e) => {
      labelForCounts.set(e.attribs.for, (labelForCounts.get(e.attribs.for) ?? 0) + 1);
    });
    index = { idCounts, labelForCounts };
    documentIndexCache.set($, index);
  }
  return index;
}

/** Counts <label>s associated with a form control: explicit (label[for=id]) plus an implicit wrapping <label>. */
function CountAssociatedLabels($: CheerioAPI, element: Element): number {
  const id = element.attribs.id;
  let count = id ? GetDocumentIndex($).labelForCounts.get(id) ?? 0 : 0;
  //A wrapping label only labels this control if it has no `for` pointing elsewhere (for=id was already counted).
  const wrapping = $(element).closest("label");
  if (wrapping.length && wrapping.attr("for") === undefined) count++;
  return count;
}

/** True if the element is named via aria-label, aria-labelledby (to an existing id), or title. */
function HasAriaName($: CheerioAPI, element: Element): boolean {
  if (element.attribs["aria-label"]?.trim()) return true;
  const labelledBy = element.attribs["aria-labelledby"]?.trim();
  if (labelledBy && labelledBy.split(/\s+/).some((id) => GetDocumentIndex($).idCounts.has(id))) return true;
  return !!element.attribs.title?.trim();
}

/** True if the element has an accessible name from ARIA/title or from its (nested) content. */
function HasAccessibleName($: CheerioAPI, element: Element): boolean {
  return HasAriaName($, element) || HasTextContent($, element);
}

/**
 * True if the element's descendants supply non-whitespace text: text nodes, images with non-empty alt,
 * or nested elements named via aria-label. Content hidden with aria-hidden="true" is ignored.
 */
function HasTextContent($: CheerioAPI, element: Element): boolean {
  let found = false;
  $(element)
    .contents()
    .each((i, node) => {
      if (found) return false;
      if (node.type === "text") {
        found = node.data.trim().length > 0;
      } else if (isElement(node) && node.attribs["aria-hidden"] !== "true") {
        if (node.name === "img" || (node.name === "input" && InputType(node) === "image")) {
          found = !!node.attribs.alt?.trim();
        } else {
          found = !!node.attribs["aria-label"]?.trim() || HasTextContent($, node);
        }
      }
    });
  return found;
}

/** Visible text content of an element, excluding aria-hidden subtrees. */
function VisibleText($: CheerioAPI, element: Element): string {
  return $(element)
    .contents()
    .toArray()
    .map((node) => {
      if (node.type === "text") return node.data;
      if (isElement(node) && node.attribs["aria-hidden"] !== "true") return VisibleText($, node);
      return "";
    })
    .join("");
}

function NormalizeText(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

/** BCP 47 tag (e.g. "en", "en-US", "zh-Hant-TW"): validates the primary language subtag, case-insensitively. */
function IsValidLang(lang: string): boolean {
  const primary = lang.trim().split("-")[0].toLowerCase();
  return primary in by639_1 || primary in by639_2T || primary in by639_2B;
}

/** Elements that receive keyboard focus without a tabindex. */
function IsNativelyFocusable(element: Element): boolean {
  const a = element.attribs;
  if (a.disabled !== undefined) return false;
  switch (element.name) {
    case "a":
    case "area":
      return a.href !== undefined;
    case "button":
    case "select":
    case "textarea":
    case "iframe":
    case "summary":
      return true;
    case "input":
      return InputType(element) !== "hidden";
    case "audio":
    case "video":
      return a.controls !== undefined;
  }
  return a.contenteditable === "" || a.contenteditable === "true";
}

/** Reachable with the Tab key: natively focusable or tabindex >= 0, and not removed via tabindex < 0. */
function IsTabbable(element: Element): boolean {
  const tabindex = parseInt(element.attribs.tabindex ?? "", 10);
  if (!isNaN(tabindex)) return tabindex >= 0 && element.attribs.disabled === undefined;
  return IsNativelyFocusable(element);
}

/** Validates an autocomplete attribute against the HTML Living Standard autofill grammar. */
function IsValidAutocomplete(value: string): boolean {
  const tokens = value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return false;
  if (tokens.length === 1 && (tokens[0] === "on" || tokens[0] === "off")) return true;
  let i = 0;
  if (tokens[i]?.startsWith("section-")) i++;
  if (tokens[i] === "shipping" || tokens[i] === "billing") i++;
  const contactType = ["home", "work", "mobile", "fax", "pager"].includes(tokens[i]);
  if (contactType) i++;
  const field = tokens[i++];
  if (!field || !AUTOCOMPLETE_FIELDS.has(field)) return false;
  if (contactType && !/^(tel|email|impp)/.test(field)) return false;
  if (tokens[i] === "webauthn") i++;
  return i === tokens.length;
}

/** Parses an inline style attribute into a map of lowercase property -> value. */
function ParseStyle(style: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const declaration of style.split(";")) {
    const colon = declaration.indexOf(":");
    if (colon > 0) {
      map.set(
        declaration.slice(0, colon).trim().toLowerCase(),
        declaration.slice(colon + 1).replace(/!important/i, "").trim().toLowerCase()
      );
    }
  }
  return map;
}

type RGB = [number, number, number];

/** Parses opaque CSS colours (#rgb, #rrggbb, rgb(), basic named colours). Returns undefined for anything else. */
function ParseColor(value: string | undefined): RGB | undefined {
  if (!value) return undefined;
  value = value.trim();
  if (value in NAMED_COLORS) return NAMED_COLORS[value];
  let m = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(value);
  if (m) {
    let hex = m[1];
    if (hex.length <= 4) hex = hex.split("").map((c) => c + c).join("");
    if (hex.length === 8 && hex.slice(6) !== "ff") return undefined; //translucent: depends on what's underneath
    return [0, 2, 4].map((o) => parseInt(hex.slice(o, o + 2), 16)) as RGB;
  }
  m = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(value);
  if (m) {
    if (m[4] !== undefined && parseFloat(m[4]) < (m[4].endsWith("%") ? 100 : 1)) return undefined;
    return [Number(m[1]), Number(m[2]), Number(m[3])];
  }
  return undefined;
}

/** WCAG 2.2 contrast ratio, (L1 + 0.05) / (L2 + 0.05), using relative luminance. */
function ContrastRatio(a: RGB, b: RGB): number {
  const luminance = (rgb: RGB) => {
    const [r, g, bl] = rgb.map((c) => {
      const s = c / 255;
      return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Large text per WCAG: at least 18pt (24px), or 14pt (~18.66px) bold. Only inline font-size is known. */
function IsLargeText(element: Element, style: Map<string, string>): boolean {
  const m = /^([\d.]+)(px|pt)$/.exec(style.get("font-size") ?? "");
  if (!m) return false;
  const px = m[2] === "pt" ? parseFloat(m[1]) * (4 / 3) : parseFloat(m[1]);
  const weight = style.get("font-weight") ?? "";
  const bold = weight === "bold" || weight === "bolder" || parseInt(weight, 10) >= 700 || ["b", "strong"].includes(element.name);
  return px >= 24 || (bold && px >= 18.66);
}

const NAMED_COLORS: Record<string, RGB> = {
  black: [0, 0, 0], white: [255, 255, 255], red: [255, 0, 0], green: [0, 128, 0], blue: [0, 0, 255],
  yellow: [255, 255, 0], gray: [128, 128, 128], grey: [128, 128, 128], silver: [192, 192, 192],
  maroon: [128, 0, 0], navy: [0, 0, 128], purple: [128, 0, 128], teal: [0, 128, 128], olive: [128, 128, 0],
  lime: [0, 255, 0], aqua: [0, 255, 255], fuchsia: [255, 0, 255], orange: [255, 165, 0],
  lightgray: [211, 211, 211], lightgrey: [211, 211, 211], darkgray: [169, 169, 169], darkgrey: [169, 169, 169],
};

/** Matches inline handler code that submits a form, navigates, or opens a window. */
const CONTEXT_CHANGE_PATTERN = /\.submit\s*\(|location(?:\.href)?\s*=|location\.(?:assign|replace)\s*\(|window\.open\s*\(/;

const FOCUSABLE_WIDGET_ROLES = new Set([
  "button", "link", "checkbox", "radio", "switch", "tab", "menuitem", "menuitemcheckbox", "menuitemradio",
  "slider", "spinbutton", "textbox", "searchbox", "combobox",
]);

const NAME_FROM_CONTENT_ROLES = new Set([
  "button", "link", "checkbox", "radio", "switch", "tab", "menuitem", "menuitemcheckbox", "menuitemradio",
  "option", "treeitem",
]);

const LANDMARK_ROLES = new Set(["main", "navigation", "banner", "contentinfo", "complementary", "region", "search", "form"]);

//WAI-ARIA 1.2 concrete roles (abstract roles such as "widget" or "landmark" are not allowed in content).
const ARIA_ROLES = new Set([
  "alert", "alertdialog", "application", "article", "banner", "blockquote", "button", "caption", "cell",
  "checkbox", "code", "columnheader", "combobox", "complementary", "contentinfo", "definition", "deletion",
  "dialog", "directory", "document", "emphasis", "feed", "figure", "form", "generic", "grid", "gridcell",
  "group", "heading", "img", "insertion", "link", "list", "listbox", "listitem", "log", "main", "marquee",
  "math", "menu", "menubar", "menuitem", "menuitemcheckbox", "menuitemradio", "meter", "navigation", "none",
  "note", "option", "paragraph", "presentation", "progressbar", "radio", "radiogroup", "region", "row",
  "rowgroup", "rowheader", "scrollbar", "search", "searchbox", "separator", "slider", "spinbutton", "status",
  "strong", "subscript", "superscript", "switch", "tab", "table", "tablist", "tabpanel", "term", "textbox",
  "time", "timer", "toolbar", "tooltip", "tree", "treegrid", "treeitem",
]);

//WAI-ARIA 1.2 states and properties.
const ARIA_ATTRIBUTES = new Set([
  "aria-activedescendant", "aria-atomic", "aria-autocomplete", "aria-braillelabel", "aria-brailleroledescription",
  "aria-busy", "aria-checked", "aria-colcount", "aria-colindex", "aria-colindextext", "aria-colspan",
  "aria-controls", "aria-current", "aria-describedby", "aria-description", "aria-details", "aria-disabled",
  "aria-dropeffect", "aria-errormessage", "aria-expanded", "aria-flowto", "aria-grabbed", "aria-haspopup",
  "aria-hidden", "aria-invalid", "aria-keyshortcuts", "aria-label", "aria-labelledby", "aria-level",
  "aria-live", "aria-modal", "aria-multiline", "aria-multiselectable", "aria-orientation", "aria-owns",
  "aria-placeholder", "aria-posinset", "aria-pressed", "aria-readonly", "aria-relevant", "aria-required",
  "aria-roledescription", "aria-rowcount", "aria-rowindex", "aria-rowindextext", "aria-rowspan",
  "aria-selected", "aria-setsize", "aria-sort", "aria-valuemax", "aria-valuemin", "aria-valuenow",
  "aria-valuetext",
]);

//Required states and properties per WAI-ARIA 1.2 (for roles used on non-native elements).
const REQUIRED_ARIA_ATTRIBUTES: Record<string, string[]> = {
  checkbox: ["aria-checked"],
  radio: ["aria-checked"],
  switch: ["aria-checked"],
  menuitemcheckbox: ["aria-checked"],
  menuitemradio: ["aria-checked"],
  combobox: ["aria-expanded"],
  slider: ["aria-valuenow"],
  scrollbar: ["aria-valuenow"],
};

//Autofill field names from the HTML Living Standard (used by 1.3.5 Identify Input Purpose).
const AUTOCOMPLETE_FIELDS = new Set([
  "name", "honorific-prefix", "given-name", "additional-name", "family-name", "honorific-suffix", "nickname",
  "username", "new-password", "current-password", "one-time-code", "organization-title", "organization",
  "street-address", "address-line1", "address-line2", "address-line3", "address-level4", "address-level3",
  "address-level2", "address-level1", "country", "country-name", "postal-code", "cc-name", "cc-given-name",
  "cc-additional-name", "cc-family-name", "cc-number", "cc-exp", "cc-exp-month", "cc-exp-year", "cc-csc",
  "cc-type", "transaction-currency", "transaction-amount", "language", "bday", "bday-day", "bday-month",
  "bday-year", "sex", "url", "photo", "tel", "tel-country-code", "tel-national", "tel-area-code", "tel-local",
  "tel-local-prefix", "tel-local-suffix", "tel-extension", "email", "impp",
]);
