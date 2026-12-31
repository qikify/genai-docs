# Workflows

**Workflows** are where you build and test templates. Run your setup on your own photos, compare models and prompts side by side, chain several steps, and try a whole list of prompt values. When a setup works, save it as a template.

Each time a template runs, you see one model's result. To find out which model suits your photos, which prompt gives steady results, or which customer option spoils the image, you would have to run things one by one and keep notes. A workflow puts all of that on one screen, and keeps every result together with the setup that made it.

## Workflows in one minute

- Photos go into **Input**. Each step, such as **Edit**, runs one model. Results come out at **Output**.
- Wire one **Prompt** node into several steps to give them the same prompt.
- Click **Run**. In **Results**, each row is one photo and each column is one branch, so you compare them side by side.
- Star the results you like. Select a step and choose **Save as template** to keep its setup.

## What you can do with Workflows

| You want to | Use case | Main nodes |
| --- | --- | --- |
| Find the model or prompt that works best on your photos | [Compare models or prompts](#compare) | Input, Prompt, several Edit steps |
| Make sure every option your customers can pick gives a good image | [Check every customer option](#options) | Prompt, Variables |
| Get a ready-to-use image from one run | [Chain steps](#chain) | Edit, Remove background |
| Keep tasks running when the main model has a problem | [Pick a backup template](#backup) | Several Edit steps |
| Find ideas for a new collection | [Explore styles and themes](#explore) | Prompt, Variables |
| Treat many photos the same way | [Process a batch](#batch) | Input, image tools |
| Finish images with your own code | [Call endpoint](./call-endpoint.md) | Call endpoint |

If you only need one model on one photo, a [template](./templates.md) is quicker.

### Test like a pro

- **Keep a fixed test set.** Keep 5 to 10 photos in a workflow of their own, so every comparison runs on the same photos. Include the hard cases your customers send: dark or backlit photos, two pets or two people, very dark or very light fur, side angles, small or compressed images, and busy backgrounds.
- **Change one thing at a time.** Change the model or the prompt, not both, so you know what made the difference.
- **Start small.** Run 2 or 3 photos first, then the whole set. **Run** does not show a total before you click it: add up the credits on the steps and multiply by the number of photos or rows.
- **Star what works.** The **Favourites** tab keeps results from every run of the workflow, with the setup that made them.
- **Changed only the last step? Use Run selected.** Steps above it that did not change are reused and cost 0 credits.

### Compare models or prompts {#compare}

**Use it when** a new model comes out, your results are not steady, or you are about to create a template.

1. Add your test photos to **Input** and your prompt to a **Prompt** node.
2. Add one **Edit** step for each model you want to compare. The model list shows the credits for each model.
3. Wire **Input** and **Prompt** into every step, and every step into **Output**.
4. Click **Run**, then open **Results**. 3 models on 10 photos make 30 images.
5. Star the best results. Select the step of the winning model and use [Save as template](#_9-save-it-as-a-template).

To compare two versions of a prompt, use two **Edit** steps with the same model and type a different prompt into each step. For example, if dark fur loses detail, keep your current prompt in one step and add this line in the other:

```text
For dark fur, show the fur texture with soft highlights so the face and eyes stay clear.
```

Saving creates a new template. The template you use today stays as it is until you switch to the new one.

**Example.** Two pet photos, one shared prompt, Nano Banana Edit (Gemini 2.5) against Seedream 5 Lite Edit: 4 images, 16 credits, 40 seconds.

```text
Dress this pet in a red knitted scarf. Keep the same pet, pose and background.
```

![One Prompt node wired into two Edit steps that use different models.](./assets/wf-04-compare-models.png)

![The results: each row is a photo, each column is a model.](./assets/wf-06-results-grid.png)

A more detailed portrait prompt to start from:

```text
Turn this photo into a soft watercolor portrait of the same pet.
Keep the exact face shape, eye color, fur colors and markings.
Keep the pose and head angle.
Loose brush strokes, gentle washes of color, plain off-white paper background.
No text, no border.
```

**What to look for**

- Does each result keep the same pet or person: face, eye color, fur colors and markings?
- Which model holds up on the hard photos in your test set?
- The credits and time on each card: is the cheaper model good enough?
- Click a card to see the **Setup** that made it.

### Check every customer option {#options}

**Use it when** part of your prompt changes with what the customer picks, such as a color, an outfit or a background, and you want every option to look good before you start selling.

1. In the **Prompt** node, put the part that changes in double braces, for example <code v-pre>{{outfit}}</code>.
2. Add a **Variables** node and wire it into the **Prompt** node. Add one row per option, or click **Import CSV**.
3. Keep one photo in **Input**, then click **Run**. Each row runs once, and its result is labeled with its value.
4. If an option looks wrong, reword it. To run only a few options again, import a short CSV with just those rows. Importing replaces the table.
5. Switch to another test photo and repeat.

When every option works, use the same wording in your template's prompt. To check the options of a template you have already saved, [Variable Runner](./variable-runner.md) runs that template with a table of values.

**Example**

```text
Dress this pet in {{outfit}}.
Keep the same pet: face, eye color, fur colors and markings.
Keep the pose and the original background.
The outfit should fit naturally and look like real fabric.
```

```csv
outfit
a red knitted scarf
a red Santa hat with white trim
a reindeer antlers headband
a green elf costume
a black bow tie at the neck
```

In our test, <code v-pre>Dress this pet in a {{color}} knitted scarf.</code> with the rows `green` and `yellow` on one photo made 2 images for 8 credits in 8 seconds, with Nano Banana Edit (Gemini 2.5).

![Results labeled Run 1 green and Run 2 yellow.](./assets/wf-18-variables-results.png)

**What to look for**

- An option that changes the face or the fur color.
- An option the model reads the wrong way, such as a bow tie placed on the head. Say where it goes: `a black bow tie at the neck`.

### Chain steps {#chain}

**Use it when** the image needs more work after the model, such as removing the background for a shirt or a sticker.

1. Build **Input** → **Edit** → **Output** and run it until you like the images.
2. Add a step after **Edit**, such as **Remove background**, and wire **Edit** → **Remove background** → **Output**.
3. Select the new step and click **Run selected**. The **Edit** step is reused, so you only pay for the new step.
4. Select the last step and use **Save as template**. The model step and its prompt go into the template, and **Remove background** becomes its post-processing.

**Example.** **Remove background** was added after an **Edit** step that had already run on 2 photos. **Run selected** made 2 images for 4 credits in 6 seconds, and the edits were not charged again.

![Results of Run selected, showing the Edit and Remove background chain.](./assets/wf-11-run-selected-results.png)

![The new template, with Remove background as post-processing.](./assets/wf-13-new-template.png)

For images you plan to cut out, ask for a plain background with no shadow:

```text
Turn this photo into a bold cartoon sticker of the same pet.
Keep the face, eye color, fur colors and markings.
Thick clean outline around the pet.
Plain light gray background, no shadow, no text.
```

A template holds one model step plus post-processing, so a chain with two model steps, such as **Generate** then **Edit**, cannot be saved as a template.

### Pick a backup template {#backup}

**Use it when** you want a backup for each template before a busy period, so tasks keep running if the main model or its provider has a problem.

1. Set up [Compare models or prompts](#compare) with your template's prompt: one **Edit** step with your main model and two with other models as candidates.
2. Click **Run** and pick the candidate whose results come closest to the main model on the whole test set.
3. Select that step and use **Save as template**. Give it a clear name, such as "Pet watercolor - Backup".
4. Open your main template and set the new template as its fallback. See [Fallback Template](./fallback-template.md).

**Example.** 5 test photos and 3 models make 15 images. The cost is the credits of the 3 models added together, times 5.

**What to look for**

- Does the candidate keep the same subject?
- Is the style close enough that customers would not notice the switch?
- How long does each candidate take?

**Save as template** does not accept a step that has a **+ Fallback** model, so leave that empty on the step you save. The template's fallback is set on the template itself.

### Explore styles and themes {#explore}

**Use it when** you plan a new season or product line and want to see one photo in many styles before you build templates.

1. Write a prompt with two parts that change, such as <code v-pre>{{style}}</code> and <code v-pre>{{theme}}</code>. The **Variables** table gets one column for each.
2. Add one row for each combination, or import a CSV with both columns.
3. Keep one photo in **Input**, click **Run**, and star the combinations you like.
4. For each favourite, open the card, copy the finished prompt from **Setup**, and try it in [Compare models or prompts](#compare) before you save a template.

**Example**

```text
Turn this pet photo into a {{style}} illustration with a {{theme}} feel.
Add a few simple decorations that fit the theme around the pet.
Keep the same pet: face, eye color, fur colors and markings.
Centered composition, plain light background, no text.
```

```csv
style,theme
soft watercolor,Christmas
bold cartoon,Christmas
soft watercolor,Valentine's Day
bold cartoon,Valentine's Day
vintage poster,Halloween
```

5 rows make 5 images. The cost is the credits of the step times 5.

### Process a batch {#batch}

**Use it when** many photos need the same treatment, such as removing the background from every product photo.

1. Build the chain, for example **Input** → **Remove background** → **Output**, and pick a model for each step.
2. Try 2 or 3 photos first. Then add the rest, up to 100 photos of 10 MB each.
3. Click **Run** and keep the page open until every photo has started.
4. **Download all** saves the results in one ZIP file. **Retry failed** runs only the photos that failed.

**Example.** 20 product photos through **Remove background** cost the credits of that step times 20.

With several photos in **Input**, a **Variables** node can hold only one row.

### Example: build a Christmas template {#journey}

1. [Explore styles and themes](#explore): try 5 combinations on one photo and keep the best 2.
2. [Compare models or prompts](#compare): run the chosen prompt with 3 models on your test set, and pick a model.
3. [Check every customer option](#options): test each outfit your customers can choose.
4. [Chain steps](#chain): add **Remove background**, use **Run selected**, then **Save as template**.
5. [Pick a backup template](#backup): save a backup and set it on the new template.

## At a glance

| Question | Answer |
| --- | --- |
| Where is it? | **Workflows** in the sidebar |
| What can I put on the canvas? | **Input**, **Reference**, **Prompt**, **Variables**, **Output**, **Generate**, **Edit**, **Remove background**, **Upscale**, **Resize**, **Face cutout**, **Depth map**, **Call endpoint** |
| How many photos per run? | Up to 100 on **Input**, 10 MB each |
| How many prompt variables? | Up to 20, with up to 100 runs in the table |
| What does it cost? | Each step shows its credits. A step is charged each time it makes an image, so 2 photos through 2 models is 4 charges |
| Can I reuse a setup? | Yes, with **Save as template** or **Convert to template** |

## How it works

Images travel along the wires, from **Input** through your steps to **Output**.

| Node | What it does |
| --- | --- |
| **Input** | Holds the photos the workflow works on. One per workflow. |
| **Reference** | Holds extra images that guide a step. Wire it into a step's **Reference Images**. |
| **Prompt** | Holds a prompt that one or more steps can share. |
| **Variables** | Holds a table of values for the <code v-pre>{{names}}</code> in a prompt. |
| **Generate** | Makes an image from a prompt. |
| **Edit** | Changes an image according to a prompt. |
| **Remove background**, **Upscale**, **Resize**, **Face cutout**, **Depth map** | Image tools. |
| **Call endpoint** | Sends the image to your own server and carries on with the image that comes back. See [Call endpoint](./call-endpoint.md). |
| **Output** | Collects what the run makes. One per workflow. |

Each path that ends at **Output** is a branch. Each branch becomes a column in the results. If one branch fails, the others carry on, and the steps after the failed one are skipped.

## Before you start

- Your role needs permission to run tasks. Viewers cannot run or edit workflows.
- You need enough credits for the steps that will run.
- Have your photos ready. Each one must be 10 MB or smaller.

## 1. Create a workflow

Open **Workflows** in the sidebar and click **New workflow**. From this list you can also search, click **Import** to load a workflow saved as a `.json` file, and use the icons on each row to duplicate, export or delete a workflow.

![The Workflows list with Import, New workflow, search and the row actions.](./assets/wf-01-workflow-list.png)

A new workflow starts with **Input** and **Output** on the canvas. Click the name at the top to rename it. Changes are saved automatically, and the toolbar shows **Saved**.

![A new workflow with the node list on the left and Input and Output on the canvas.](./assets/wf-02-new-workflow.png)

## 2. Add steps and wire them

Click a node in the left panel to add it. Use **Search nodes** to find one. Drag from the dot on the right of a node to a dot on the left of the next node to connect them.

A simple edit looks like this: **Input** → **Edit** → **Output**.

| To do this | Use |
| --- | --- |
| Delete the selected node | `Delete` key |
| Copy and paste a node | `Ctrl + C`, `Ctrl + V` |
| Undo and redo | Toolbar arrows, or `Ctrl + Z` and `Ctrl + Y` |
| See the whole canvas | Fit view button in the toolbar |

## 3. Add your photos

On the **Input** node, click **Add or drop images**. The counter shows how many you have, for example **2 / 100**, and each thumbnail shows its size and a trash button.

With 2 or more photos, the workflow runs once for each photo.

## 4. Choose a model for each step

Open **Model** on a step. The list has a search box and shows the credits for each model. [Call endpoint](./call-endpoint.md) has no model to choose: its gear holds the **Endpoint URL**.

![The model list on a Generate step, with credits for each model.](./assets/wf-03-model-picker.png)

The gear icon opens the settings of the model you picked, such as aspect ratio. When you switch models, a setting the new model does not support is listed under **Not carried over**.

**Resize** needs a width and a height before it can run. Open the gear and fill in both, as whole numbers from 1 to 16384.

### Add a fallback model

Click **+ Fallback** on a step to choose a backup model for it.

![The fallback model list on an Edit step.](./assets/wf-15-fallback-model.png)

::: warning
A step with a fallback model cannot be saved as a template. Remove the fallback first, then use [Save as template](#_9-save-it-as-a-template).
:::

## 5. Share a prompt between steps

You can type a prompt directly into a step. To use one prompt in several places, add a **Prompt** node, write the prompt there, and wire it into each step's prompt.

- The **Prompt** node shows how many steps use it, for example **Used by 2 steps**.
- A wired step shows the shared prompt and where it comes from.
- **Disconnect** gives that step its own copy of the prompt.
- A step can take only one **Prompt** node.
- A **Prompt** node that is not wired to anything does not run and costs nothing.

For example, to compare two models on two pet photos, wire one prompt into two **Edit** steps:

> Dress this pet in a red knitted scarf. Keep the same pet, pose and background.

![Input with two photos, one Prompt wired into two Edit steps with different models, both ending at Output.](./assets/wf-04-compare-models.png)

## 6. Run the workflow

Click **Run**. The bar above the toolbar shows progress and credits, for example **2 of 2 done · 16 credits**. Click **Cancel** there to stop a run that is in progress.

With several photos, keep the page open until every photo has started. Leaving or reloading earlier stops the ones that have not started.

If something is missing, nothing runs and the node is marked in red.

![The Input node marked with Add an image to this Input.](./assets/wf-05-missing-input.png)

## 7. Look at the results

Click **Results** at the top. Each row is one photo, and each column is one branch. Every card shows the image, its credits and its time.

![A results grid with two photos as rows and two models as columns.](./assets/wf-06-results-grid.png)

Click a card to open it. The side panel shows the large image and the **Setup** that made it: the input, each step, its model, prompt and settings. You can copy the prompt from there, and use **Save** to download the image.

![The side panel of a result with Favourite, Convert to template, Save and Setup.](./assets/wf-07-result-setup.png)

- **Download all** saves the results of the run. With 2 or more images you get one ZIP file.
- **Retry failed** appears when some photos or rows failed, and runs only those again.

### Keep your favourites

Click the star on a card. The **Favourites** tab keeps results from any run of this workflow, together with the setup that made them.

![The Favourites tab with one saved result.](./assets/wf-08-favourites.png)

### Open a past run

Click **History** at the top and pick a run. **Results** then shows that run with the setup it used. Your canvas stays as it is now.

![Run history with the status, time, duration and credits of each run.](./assets/wf-09-run-history.png)

Images from a run you start in the portal are kept. Images from a run started through the API are deleted after 7 days, and its cards then show **Image expired**.

## 8. Run only part of the workflow

You do not have to pay for the whole canvas again after changing one step. Select a step, and **Run** becomes **Run selected**. The arrow beside it opens these choices:

| Choice | What runs |
| --- | --- |
| **Run selected** | The selected step and the steps above it. Earlier results are reused where nothing changed |
| **Run all** | Every step. Nothing is reused |
| **Save as template** | Makes a new template from the steps that **Run selected** would run |

![The selected Remove background step and the menu with Run selected, Run all and Save as template.](./assets/wf-10-run-selected-menu.png)

A step above is reused when its model, settings and input images are the same as before. It runs again if you changed any of them, or if its earlier image has expired. A reused step is marked **Reused** and costs 0 credits.

In this example, **Remove background** was added after an **Edit** step that had already run. **Run selected** charged 4 credits for the two background removals and nothing for the edits.

![Results of Run selected, showing the Edit and Remove background chain.](./assets/wf-11-run-selected-results.png)

## 9. Save it as a template

1. Select the last step you want in the template.
2. Open the arrow beside **Run selected** and click **Save as template**.
3. Enter a name and click **Save**.
4. Click **Open template** to see it.

![The Save as template dialog.](./assets/wf-12-save-as-template.png)

You can also click **Convert to template** on a result card or in its side panel. It makes a template from the steps that produced that image.

The model, its prompt and settings go into the template. **Remove background**, **Upscale** and **Face cutout** steps that come after the model become the template's post-processing, in the same order.

![The new template with the Edit model, its prompt, and Remove background as post-processing.](./assets/wf-13-new-template.png)

The template is a separate copy. Changing the workflow later does not change it, and saving again always creates a new template. It never updates an existing one.

A template holds one model step plus post-processing, so some paths cannot be saved. You see this message after clicking **Save**, and no template is created.

![The message that these steps cannot be saved as a template.](./assets/wf-14-template-refused.png)

A [Call endpoint](./call-endpoint.md) step cannot go into a template. If your selection holds one, **Save as template** and **Convert to template** answer **A Call endpoint step can’t go into a template**.

## 10. Run a list of prompt values

Use a **Variables** node to run the same workflow with different words in the prompt.

1. In a **Prompt** node, or a step's prompt, put a name in double braces, for example <code v-pre>Dress this pet in a {{color}} knitted scarf.</code>
2. Add a **Variables** node and wire it into that prompt. The table gets one column for each name.
3. Fill in a value, then click **Add run** for more rows. Each row is one run.
4. Click a row to check the finished prompt on the **Prompt** node.
5. Click **Run**.

![A Prompt node previewing run 1 of 3, wired to a Variables table with blue, purple and orange.](./assets/wf-16-variables.png)

### Import a CSV file

Click **Import CSV** on the **Variables** node. The header row must name your variables. Importing replaces the rows already in the table.

```csv
color
blue
purple
orange
```

### Photos or rows, not both

One run can repeat over your photos or over your rows, but not both. With several photos and several rows, **Run** is unavailable until you keep one photo or one row.

![The message that several photos and several runs cannot run together.](./assets/wf-17-variables-blocked.png)

Results show one row for each run, labeled with its values.

![Results labeled Run 1 green and Run 2 yellow.](./assets/wf-18-variables-results.png)

## Messages you may see

| Message | What to do |
| --- | --- |
| Add an image to this Input. | Add at least one photo to **Input** |
| Fix the steps marked on the canvas, then run again. | Check the nodes marked in red |
| This Prompt is empty. | Write something in the **Prompt** node |
| Image must be 10 MB or smaller. | Use a smaller file |
| This step takes up to *N* images, so some were left out. | Add no more images than the number shown |
| The Input takes up to 100 photos, so only the first 100 run. | Split the photos into more than one run |
| A batch takes up to 100 runs, so only the first 100 run. | Split the rows into more than one run |
| <code v-pre>Run 1: {{color}} is required.</code> | Fill the empty cell in that row |
| A run can use at most 20 batch variables. | Write the extra values directly into the prompt |
| Several photos and several runs can't run together. Keep one photo, or one run. | Keep one photo, or one row |
| Only one Variables node can hold several runs. Keep one run in the others. | Keep several rows in one **Variables** node only |
| These steps cannot be saved as a template, because templates do not support this path. | Remove fallback models, and select a path with one model step followed by supported tools |
| A Call endpoint step can’t go into a template | Select a path without a **Call endpoint** step |
| The address must start with https:// | Change the **Endpoint URL** of the **Call endpoint** step |
| Your endpoint answered … and other messages about your endpoint | See [When a call fails](./call-endpoint.md#when-a-call-fails) |
| Rate limit reached. Starting again in *N* s. | Wait. The run continues after the countdown |
| This workflow was saved somewhere else since you opened it, so changes made here are not saved. | Reload the page before editing again |

## Troubleshooting

| Problem | Check |
| --- | --- |
| I cannot add another **Input** or **Output** | A workflow has one of each |
| **Run** does not become **Run selected** | Click a step to select it |
| A step ran again when I expected it to be reused | Its model, settings or input images changed, or its earlier image has expired |
| A past result shows **Image expired** | Images from an API run are deleted after 7 days. Run the workflow again |
| I want a copy of a workflow | Use the duplicate icon in the **Workflows** list |

## Good to know

- **Run** does not show a total price before you click it. Add up the credits shown on the steps, multiplied by your number of photos or rows.
- A template saved from a workflow works like any other template.

## Next steps

Start with [Compare models or prompts](#compare) on 3 of your test photos. When you have picked a model, use [Chain steps](#chain) to finish the setup and save it as a template.

- [Run a workflow through the API](/api/startRun): start a saved workflow on your own images from your code.
- [Call endpoint](./call-endpoint.md): send an image to your own server in the middle of a workflow.
- [Templates](./templates.md): save prompts and model settings.
- [Variable Runner](./variable-runner.md): run a saved template with a table of values.
- [Fallback Template](./fallback-template.md): give a template a backup.
