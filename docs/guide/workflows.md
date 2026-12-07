# Workflows

A template runs one model, then optional post-processing. When you want to compare two models on the same photos, chain several steps, or try a list of prompt values, you end up running things one by one and copying results around.

**Workflows** give you a canvas for that. You place steps, wire them together, press **Run**, and see every result side by side. When a setup works, you save it as a template.

## At a glance

| Question | Answer |
| --- | --- |
| Where is it? | **Workflows** in the sidebar |
| What can I put on the canvas? | **Input**, **Reference**, **Prompt**, **Variables**, **Output**, **Generate**, **Edit**, **Remove background**, **Upscale**, **Resize**, **Face cutout**, **Depth map** |
| How many photos per run? | Up to 100 on **Input**, 10 MB each |
| How many prompt variables? | Up to 20, with up to 100 runs in the table |
| What does it cost? | Each step shows its credits. A step is charged each time it makes an image, so 2 photos through 2 models is 4 charges |
| Can I reuse a setup? | Yes, with **Save as template** or **Convert to template** |

## When to use it

- **Compare models**: send the same photos and the same prompt to two or more models.
- **Process many photos**: add up to 100 photos and apply the same steps to each one.
- **Try prompt values**: run one prompt with a table of colors, styles or backgrounds.
- **Chain steps**: edit a photo, then remove its background, in one run.
- **Build a template**: experiment on the canvas, then keep the version that works.

If you only need one model on one photo, a [template](./templates.md) is quicker.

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

Open **Model** on a step. The list has a search box and shows the credits for each model.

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

Result images are kept for 30 days. After that a card shows **Image expired**.

## 8. Run only part of the workflow

You do not have to pay for the whole canvas again after changing one step. Select a step, and **Run** becomes **Run selected**. The arrow beside it opens these choices:

| Choice | What runs |
| --- | --- |
| **Run selected** | The selected step and the steps above it. Earlier results are reused where nothing changed |
| **Run all** | Every step. Nothing is reused |
| **Save as template** | Makes a new template from the steps that **Run selected** would run |

![The selected Remove background step and the menu with Run selected, Run all and Save as template.](./assets/wf-10-run-selected-menu.png)

A step above is reused when its model, settings and input images are the same as before. It runs again if you changed any of them, or if its earlier image is older than 30 days. A reused step is marked **Reused** and costs 0 credits.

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

## Worked example

These runs used two pet photos. Times and credits are what this test showed, and yours depend on the model and the load at the time.

| Run | Setup | Images | Credits | Time |
| --- | --- | --- | --- | --- |
| Compare models | 2 photos, 1 shared prompt, Nano Banana Edit (Gemini 2.5) and Seedream 5 Lite Edit | 4 | 16 | 40s |
| Add background removal | **Run selected** on **Remove background** after the Gemini edit | 2 | 4 | 6s |
| Try two colors | 1 photo, 2 variable rows, Nano Banana Edit (Gemini 2.5) | 2 | 8 | 8s |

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
| Rate limit reached. Starting again in *N* s. | Wait. The run continues after the countdown |
| This workflow was saved somewhere else since you opened it, so changes made here are not saved. | Reload the page before editing again |

## Troubleshooting

| Problem | Check |
| --- | --- |
| I cannot add another **Input** or **Output** | A workflow has one of each |
| **Run** does not become **Run selected** | Click a step to select it |
| A step ran again when I expected it to be reused | Its model, settings or input images changed, or its earlier image is older than 30 days |
| A past result shows **Image expired** | Images are kept for 30 days. Run the workflow again |
| I want a copy of a workflow | Use the duplicate icon in the **Workflows** list |

## Good to know

- **Run** does not show a total price before you click it. Add up the credits shown on the steps, multiplied by your number of photos or rows.
- A template saved from a workflow works like any other template.

## Next steps

Start with one photo and one **Edit** step. Add a second model to compare, then save the winner as a template.

- [Templates](./templates.md): save prompts and model settings.
- [Variable Runner](./variable-runner.md): run a saved template with a table of values.
- [Fallback Template](./fallback-template.md): give a template a backup.
