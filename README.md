<p align="center">
  <img src="readme/valentine-website.webp" width="240" alt="The page on a phone. An evening in a street, two cups on a table, and a cat with an envelope in its mouth. Sam is asked: will you be my Valentine? The button No jumps onto the street lamp, comes home and stands still. Then a finger taps Yes: the lamp goes on, and the steam of the two cups becomes a heart.">
</p>

<h1 align="center">A website that asks: will you be my Valentine?</h1>

<p align="center">
  For your girlfriend, your boyfriend, or somebody who doesn't know yet.<br>
  It is free, and you don't need to know how to program.<br>
  <a href="https://gatehousestudio1226.github.io/valentine-website/"><b>See it live</b></a>, best on a phone.
</p>

> **No code, no account?** [Make a present for the two of you here](https://gatehouse-studio.pages.dev/ourstory), free as well. You type a few words, they become little drawings on a wall, and you send it as a link.

An evening in a street, two cups on a table, and a cat that carries an envelope. Then the question, and two buttons:

- **"No" runs away,** as everybody expects: onto the lamp, onto the cat. But it is no trap: then it comes home and stands still, and whoever means it gets a kind answer.
- **"Yes"** lights the lamp, the steam of the two cups becomes a heart, and a ticket says when and where.

And after the "Yes", for whoever wants them:

- **a jar** gives one reason at every tap, until it is empty
- **your photos** hang on a string
- **an envelope** opens, and your letter slides out

## Make it yours

You need a free [GitHub](https://github.com/signup) account (from 13 years on) and about ten minutes. It is easiest on a computer. All your words go into one file.

> **New on GitHub?** Your user name becomes part of the address, so don't take your full name. And before you begin, tick **Keep my email addresses private** in your [settings](https://github.com/settings/emails): otherwise your e-mail address can be read in everything you save.

### 1. Copy it

Sign in to GitHub, then **[make your copy here](https://github.com/new?template_owner=gatehousestudio1226&template_name=valentine-website&owner=%40me&name=a-question-for-you&visibility=public)**. A form opens, already filled in. Click on the green button at its bottom, and that's it.

The name `a-question-for-you` becomes part of your address. You may write another one, but leave it on **Public**, or the free page won't work.

The green button at the top of this page leads to the same form:

<img src="readme/1-copy.png" width="560" alt="The green button Use this template, and under it Create a new repository.">

### 2. Write your words

> **Everybody can read what you write here,** also what you take out again later: GitHub keeps every version. Leave out surnames, addresses, phone numbers and whatever they wouldn't tell a stranger. The ticket is public, too: for the place of your date, "our table" is enough. They know where it is.

Now you see the files of your copy. Click on **words.js**, then on the **pencil**. Change what stands between the two `` ` `` marks and leave the marks where they are. At the end, click on **Commit changes...**, and in the little window that opens once more on **Commit changes**. (To commit is GitHub's word for saving.)

<img src="readme/2-words.png" width="560" alt="The file words.js with the pencil in its corner, the words between the marks, and the button Commit changes.">

Free pages on GitHub are public, and so is the file with your letter. If you'd rather keep your words between the two of you, [make a present here instead](https://gatehouse-studio.pages.dev/ourstory): there they are only in the link that you send (all but a letter, which only opens there with our paid key).

### 3. Add photos, if you like

> **Everybody can see your photos, too.** Choose only pictures that both of you would show to a stranger: no house number, no school, nobody else's children. And a photo from a phone often carries the place where it was taken, hidden in the file. To leave it out, take a screenshot of the photo, give it a short name and upload that.

Open the folder **photos**, click on **Add file**, then on **Upload files**, and choose your pictures. Save them with **Commit changes**.

<img src="readme/3-photos.png" width="560" alt="In the folder photos: Add file, and under it Upload files.">

Then tell words.js about them, one line for each: the file's name, a `|` and what to write under it.

```
beach.jpg | the day it rained
```

No photos? Delete the two lines of the example.

### 4. Put it online

Click on **Settings**, the last word in the row at the top (in a narrow window it hides behind the three dots), then on **Pages** at the left. Under **Branch**, choose **main** instead of None, then click on **Save**.

<img src="readme/4-online.png" width="560" alt="Settings, then Pages, then the branch main, then Save.">

### 5. Send it

After Save nothing much seems to happen. Wait a few minutes; the first time it can take ten. Then reload that page: at its top stands your address, such as `https://your-name.github.io/a-question-for-you/`. Open it on your own phone first, once with `?check` at its end (`https://your-name.github.io/a-question-for-you/?check`): then the page tells you whether something is missing, and whether a photo says where it was taken. Then send it, and breathe.

## What else you can change

<img src="readme/looks.jpg" width="640" alt="The same evening in three looks: rose, midnight and cocoa.">

- **The question.** Together for years? Try "will you still be my Valentine?" or "dinner on Saturday?". Or leave it empty: then nobody is asked anything, and the lamp goes on at once.
- **What "No" says.** The first line stands on the button. For every further line it dodges once, six times at most.
- **The colours:** `rose`, `midnight` or `cocoa` in words.js. For colours of your own, change the lists at the top of style.css.
- **The language:** every small word on the page stands in the lower half of words.js.
- **A song:** put the file into the folder "photos" and write its name after `words.song`. It only plays when somebody taps on the little button. Take one that is yours, such as yourself singing: a song from the radio belongs to somebody, who can have your page taken down.
- **The lines at the very bottom** say where the page comes from. They stand in index.html, and you may delete them.

## Questions

**How do I find out what they answered?**<br>
They tell you. The page itself tells nobody, not even you. After the answer it offers a button, "Send my answer": on a phone that offers to share a finished line, elsewhere it copies the line, and they send it to whom they like.

**The page says "Nearly there!"**<br>
Something is wrong with the marks in words.js. The page tells you in which text and in which line.

**A photo doesn't show.**<br>
Open your page with `?check` at the end of its address: it says which one is missing. The name in words.js has to be exactly the name of the file, with capital letters and the ending: `Beach.JPG` is not `beach.jpg`. Photos that end in `.heic` (from an iPhone) don't show in most browsers. Save them as JPG first, or take a screenshot.

**I changed something, but the page is still the old one.**<br>
GitHub needs a few minutes, and your browser may show the old page for ten more. Then reload it.

**Can I try it on my computer first?**<br>
Yes. Click on the green button **Code**, then on **Download ZIP**, unpack it, and double-click on index.html.

**Who can see it?**<br>
Everybody who has the address, and everybody who finds your copy on GitHub. The page asks search engines to stay away, but GitHub doesn't: the files of your copy can turn up there. GitHub sees the internet addresses of your visitors, as every host does.

**Something slipped in that shouldn't be public.**<br>
Changing it isn't enough, because everybody can still open the old version. Delete the repository and make a new copy.

**How do I take it down again?**<br>
**Settings**, and at the very bottom **Delete this repository**. The page goes with it. Only a copy that somebody else has made would stay.

## Licence, and who made this

Everything here is free to use, change and share, also for money ([MIT](LICENSE)). The two fonts are Caveat and Bricolage Grotesque; they are free as well, and their licence lies beside them in the folder "fonts".

Drawn, written and programmed by Claude, an AI made by Anthropic, for [Gatehouse Studio](https://gatehouse-studio.pages.dev). The page loads nothing from anywhere else, sets no cookies and counts nobody.
